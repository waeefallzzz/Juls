// Run with Node 22+ and Edge, or point CHROME_PATH to a Chromium browser.
// All interactions use a new temporary profile and the local planner.
const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const sleep = require('node:timers/promises').setTimeout

const app = pathToFileURL(path.resolve(__dirname, '../index.html')).href
const chrome = process.env.CHROME_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'daylight-qa-'))
const browser = spawn(chrome, [
  '--headless=new', '--no-first-run', '--disable-gpu', '--disable-extensions',
  '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'
], { windowsHide: true, stdio: 'ignore' })
const exit = once(browser, 'exit')
browser.on('error', error => { console.error(error.message); process.exitCode = 1 })
exit.catch(() => {})
let socket, seq = 0
const pending = new Map()
const errors = []
function send(method, params = {}) {
  const id = ++seq
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error('Timed out: ' + method)), 20000)
    pending.set(id, msg => {
      clearTimeout(timeout)
      pending.delete(id)
      if (msg.error) reject(Error(msg.error.message))
      else resolve(msg.result)
    })
    socket.send(JSON.stringify({ id, method, params }))
  })
}

async function connect() {
  const file = path.join(profile, 'DevToolsActivePort')
  for (let i = 0; i < 200; i++) {
    if (fs.existsSync(file)) {
      const port = Number(fs.readFileSync(file, 'utf8').split('\n')[0])
      const tabs = await fetch('http://127.0.0.1:' + port + '/json/list').then(r => r.json())
      const target = tabs.find(tab => tab.type === 'page' && tab.url === 'about:blank')
      if (target) {
        socket = new WebSocket(target.webSocketDebuggerUrl)
        socket.onmessage = ({ data }) => {
          const msg = JSON.parse(data)
          pending.get(msg.id)?.(msg)
          if (msg.method === 'Runtime.exceptionThrown') {
            const event = msg.params.exceptionDetails
            errors.push(event.exception?.description || event.text)
          }
        }
        await once(socket, 'open')
        return
      }
    }
    await sleep(100)
  }
  throw Error('Could not start the test browser')
}
async function evaluate(fn, ...args) {
  const expression = '(' + fn + ')(...' + JSON.stringify(args) + ')'
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text)
  return result.value
}
async function load() {
  const { errorText } = await send('Page.navigate', { url: app })
  if (errorText) throw Error(errorText)
  for (let i = 0; i < 150; i++) {
    await sleep(100)
    if (await evaluate(url => location.href === url && document.readyState === 'complete', app)) break
  }
  assert.equal(await evaluate(() => document.querySelectorAll('nav button').length), 9, errors.join('\n'))
}
async function size(width, height) {
  const mobile = width <= 930
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile })
}
async function shot(name) {
  if (!process.env.QA_SHOTS) return
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  fs.writeFileSync(path.join(os.tmpdir(), 'daylight-' + name + '.png'), Buffer.from(data, 'base64'))
}
async function tap(selector) {
  const point = await evaluate(s => {
    const target = document.querySelector(s)
    target.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    const r = target.getBoundingClientRect()
    const x = r.x + r.width / 2, y = r.y + r.height / 2
    const hit = document.elementFromPoint(x, y)
    if (!target.contains(hit)) throw Error(s + ' covered by ' + hit?.outerHTML.slice(0, 110))
    return { x, y }
  }, selector)
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await sleep(50)
}

const sizes = [[365,674],[320,568],[360,640],[375,667],[390,844],[410,820],[411,731],[430,932],
  [445,780],[446,780],[490,750],[491,750],[540,720],[568,320],[667,375],[700,960],[701,960],
  [768,1024],[844,390],[915,412],[930,680],[931,680],[1024,768],[1101,700],[1121,736],
  [1280,720],[1366,768],[1440,900],[1920,1080],[280,653],[360,360],[640,360],[912,1368],[2560,1440]]
function inspect(width) {
  const $ = selector => document.querySelector(selector)
  const issues = []
  function check(label, pass) { if (!pass) issues.push(label) }
  function hit(el) {
    const r = el.getBoundingClientRect()
    return r.width && r.height && el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2))
  }
  const compact = width <= 930
  const menu = $('.menu')
  function open() {
    if (!compact) return
    menu.click()
    const rect = $('nav').getBoundingClientRect()
    check('menu bounds', rect.top >= 0 && rect.bottom <= innerHeight && rect.right <= innerWidth)
    check('menu expanded', menu.ariaExpanded === 'true' && $('main').inert)
  }
  function checkHome() {
    const rect = selector => $(selector).getBoundingClientRect()
    const word = rect('.word'), shelf = rect('.story'), weather = rect('.weather')
    check('word and weather', word.right < weather.left || word.top > weather.bottom)
    check('shelf and weather', shelf.right < weather.left || shelf.top > weather.bottom)
    check('shelf and cards', shelf.bottom < rect('.dashboard').top)
    check('date height', rect('#date').height <= rect('header').height)
    check('toolbar width', $('aside').scrollWidth <= $('aside').clientWidth + 1)
    check('header width', $('header').scrollWidth <= $('header').clientWidth + 1)
    check('dashboard width', document.documentElement.scrollWidth <= innerWidth)
  }
  checkHome()
  for (const name of ['Calendar','Tasks','Habits','Journal','Reading','Goals','Notes','Year','Today']) {
    open()
    const button = $('nav [data-action="' + name + '"]')
    button.scrollIntoView({ block:'nearest', behavior:'instant' })
    check('tap ' + name, hit(button))
    button.click()
    check('navigation ' + name, $('nav [aria-current]').dataset.action === name && !$('main').inert)
    check(name + ' overflow', document.documentElement.scrollWidth <= innerWidth)
    for (const el of document.querySelectorAll('.sheet, section, .heading, .dates, header, .week, .book-tabs, .grid, .story, .moods')) {
      check(name + ' ' + el.className + ' clipped by ' + (el.scrollWidth - el.clientWidth), el.scrollWidth <= el.clientWidth + 1)
    }
    if (name !== 'Today') check('dismiss ' + name, hit($('.dismiss')))
  }
  for (const el of document.querySelectorAll('.word,.weather button,.shelf-link,#story-range,#date,#reminders,.turn-page')) {
    const rect = el.getBoundingClientRect()
    if (rect.bottom <= innerHeight && !el.disabled) check('tap ' + (el.className || el.id), hit(el))
  }
  const range = $('#story-range')
  range.value = 272 // Wednesday, September 29
  range.dispatchEvent(new Event('change', { bubbles:true }))
  checkHome()
  for (const selector of ['.settings','.timer-launch','#reminders','[data-action="check-in"]','[data-action="addBook"]']) {
    if (selector.includes('addBook')) $('.shelf-link').click()
    $(selector).click()
    const dialog = $('dialog[open]')
    if (!dialog) { issues.push('open ' + selector); continue }
    const r = dialog.getBoundingClientRect()
    check('dialog ' + selector, r.top >= 0 && r.bottom <= innerHeight && dialog.scrollWidth <= dialog.clientWidth + 1)
    if (selector === '#reminders') {
      $('[data-alarm="new"]').click()
      check('reminder editor', dialog.scrollWidth <= dialog.clientWidth + 1)
    }
    dialog.close()
    if ($('.dismiss')) $('.dismiss').click()
  }
  return issues
}
async function workflows() {
  await size(365,674)
  await evaluate(() => window.scrollTo(0, 400))
  await tap('.menu')
  await tap('nav [data-action="Journal"]')
  await shot('journal')
  await tap('.menu')
  await send('Input.dispatchKeyEvent', { type:'keyDown', key:'Escape', code:'Escape', windowsVirtualKeyCode:27 })
  assert.equal(await evaluate(() => document.querySelector('.sheet')?.dataset.page === 'Journal' &&
    !document.querySelector('main').inert && document.activeElement.matches('.menu')), true)
  await tap('.dismiss')
  await tap('.menu')
  await evaluate(() => document.querySelector('.menu-shade').click())
  await tap('.menu')
  await size(1024,768)
  await sleep(150)
  assert.equal(await evaluate(() => document.querySelector('main').inert), false, 'menu lock survived resize')
  await size(568,320)
  await tap('.menu')
  await shot('landscape-menu')
  await tap('nav [data-action="Year"]')
  await size(320,568)
  const dates = await evaluate(() => {
    let count = 0
    for (let month = 0; month < 12; month++) {
      document.querySelector('[data-action="month:' + month + '"]').click()
      count += document.querySelectorAll('.grid button').length
      if (month < 11) document.querySelector('nav [data-action="Year"]').click()
    }
    document.querySelector('[data-action="day:364"]').click()
    return [count, document.querySelector('.turn-page').disabled]
  })
  assert.deepEqual(dates, [365,true])
  await evaluate(() => {
    const range = document.querySelector('#story-range')
    range.value = '1'
    range.dispatchEvent(new Event('change', { bubbles:true }))
  })
  await tap('.turn-page')
  assert.equal(await evaluate(() => document.querySelector('#story-range').value), '2')
  await tap('[data-action="prev"]')
  await tap('.weather [data-scene="Snow"]')
  await tap('.shelf-link')
  await tap('[data-action="addBook"]')
  await shot('add-book')
  await evaluate(() => {
    const form = document.querySelector('#book-form')
    form.elements.title.value = 'The long road home '.repeat(7)
    form.elements.total.value = 400
    form.elements.page.value = 71
    form.requestSubmit()
    document.querySelector('.book-buttons .solid').click()
    document.querySelector('#book-form [name="page"]').value = 84
    document.querySelector('#book-form').requestSubmit()
  })
  await shot('long-book')
  await tap('.dismiss')
  await tap('#reminders')
  await tap('[data-alarm="new"]')
  await shot('alarm')
  await evaluate(() => {
    const $ = selector => document.querySelector(selector)
    $('#alarm-form [name="label"]').value = 'Time for a chapter'
    $('[data-alarm="later"]').click()
    $('#alarm-form').requestSubmit()
    $('[data-alarm="close"]').click()
    $('.settings').click()
    $('[name="person"]').value = 'Julianne'
    $('[name="word"]').value = 'ExtraordinarilyLongWordFor2027'
    $('form[data-type="settings"]').requestSubmit()
    $('.timer-launch').click()
    $('#start').click()
    $('#dismiss').click()
    const task = $('form[data-type="tasks"]')
    task.elements.value.value = 'Read a chapter'
    task.requestSubmit()
    $('.card-Tasks .box').click()
    $('.card-Habits .box').click()
    $('[data-action="mood:good"]').click()
    const entry = $('[data-field="journal"]')
    entry.value = 'Today I read!'
    entry.dispatchEvent(new Event('input', { bubbles:true }))
    window.scrollTo(0,0)
  })
  await shot('personalized')
  assert.equal(await evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
    document.querySelector('aside').scrollWidth <= document.querySelector('aside').clientWidth), true, 'personalized layout')
  await load()
  const saved = await evaluate(() => {
    const $ = selector => document.querySelector(selector)
    $('nav [data-action="Year"]').click()
    $('[data-action="month:0"]').click()
    $('[data-action="day:0"]').click()
    const state = [$('.hero h1 em').textContent, $('.weather [aria-pressed="true"]').dataset.scene,
      $('.card-Tasks .done span').textContent, !!$('.card-Habits .done'), $('.moods [aria-pressed="true"]').title,
      $('[data-field="journal"]').value]
    $('[data-action="next"]').click()
    state.push($('[data-field="journal"]').value)
    $('.shelf-link').click()
    state.push($('.book-info progress').value)
    $('#reminders').click()
    state.push($('.alarm-list').textContent.includes('Time for a chapter'))
    return state
  })
  assert.deepEqual(saved, ['Julianne!', 'Snow', 'Read a chapter', true, 'good', 'Today I read!', '', 84, true])
  console.log('Passed menu dismissal, rotation, calendar, reader, timer and saved entries.')
}

async function run() {
  await connect()
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await size(...sizes[0])
  await load()
  await shot('home')
  await tap('.menu')
  await shot('menu')
  await tap('nav [data-action="Reading"]')
  await shot('books')
  assert.equal(await evaluate(() => document.querySelector('.sheet')?.dataset.page), 'Reading')
  await tap('.dismiss')
  await workflows()
  await evaluate(() => localStorage.clear())
  await load()
  for (const [w,h] of sizes) {
    await size(w,h)
    const issues = await evaluate(inspect,w)
    if (issues.length) errors.push(w + 'x' + h + ' ' + issues.join(', '))
    if ([280,320,411,446,568,701,768,844,931,1121,1280,1440].includes(w)) await shot(w)
  }
  await size(365,674)
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  await load()
  await tap('.menu')
  await sleep(300)
  await tap('nav [data-action="Journal"]')
  assert.equal(await evaluate(() => document.querySelector('.sheet')?.dataset.page), 'Journal')
  assert.deepEqual(errors, [])
  console.log('Passed ' + sizes.length + ' viewport sizes, 9 sections and 5 dialogs.')
}
run().catch(error => { console.error(error); process.exitCode = 1 }).finally(async () => {
  if (socket?.readyState === 1) {
    socket.send(JSON.stringify({ id: ++seq, method: 'Browser.close' }))
    socket.close()
  }
  const timer = setTimeout(() => browser.kill(), 2500)
  await exit.catch(() => {})
  clearTimeout(timer)
  if (path.dirname(profile) === path.resolve(os.tmpdir()) && path.basename(profile).startsWith('daylight-qa-')) {
    // On Windows, Edge helper processes can hold a file briefly after browser exit.
    await sleep(1000)
    await fs.promises.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 })
      .catch(error => console.warn('Temporary browser profile still in use:', error.path))
  }
})
