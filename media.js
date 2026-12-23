const quay = document.querySelector('#quay')
const theme = document.querySelector('#theme')
const motion = document.querySelector('#motion')
const music = document.querySelector('#music')
const retro = document.querySelector('#retro')
const originalTheme = theme.src
const trailer = document.querySelector('dialog')
const video = trailer.querySelector('iframe')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

let animate = !reduced.matches && !navigator.connection?.saveData
let listen = false

function showMotionState() {
  const playing = !quay.paused
  motion.classList.toggle('playing', playing)
  motion.title = playing ? 'Pause background animation' : 'Play background animation'
  motion.setAttribute('aria-label', motion.title)
}

function showMusicState() {
  const playing = !theme.paused && !theme.error
  music.setAttribute('aria-pressed', String(playing))
  music.querySelector('span').textContent = theme.error ? 'Retry' : playing ? 'On' : 'Off'
  music.title = theme.error ? 'Unable to play Carrier Wave. Try again.' : 'Carrier Wave'
}

function updateMotion() {
  if (!animate || document.hidden || trailer.open) {
    quay.pause()
    return
  }
  // With reduced motion or data saving, only fetch the movie on request.
  if (!quay.src) quay.src = new URL('./quay.mp4?v=0d03f94', import.meta.url)
  quay.play().catch(error => {
    if (error.name !== 'AbortError') showMotionState()
  })
}

function updateMusic() {
  if (!listen || trailer.open) {
    theme.pause()
    return
  }
  theme.play().catch(error => {
    if (error.name === 'AbortError') return
    listen = false
    showMusicState()
  })
}

theme.volume = 0.27
theme.addEventListener('error', () => {
  listen = false
  showMusicState()
})
for (const event of ['play', 'pause']) {
  quay.addEventListener(event, showMotionState)
  theme.addEventListener(event, showMusicState)
}
quay.addEventListener('error', () => {
  quay.hidden = true
  motion.hidden = true
})
motion.addEventListener('click', () => {
  animate = quay.paused
  updateMotion()
})
music.addEventListener('click', () => {
  if (theme.error) theme.load()
  listen = theme.paused
  updateMusic()
})
retro.addEventListener('click', () => {
  const enabled = retro.getAttribute('aria-pressed') !== 'true'
  retro.setAttribute('aria-pressed', String(enabled))
  // Both arrangements share the same two-minute loop.
  const position = theme.currentTime
  theme.src = enabled ? new URL('./title-16bit.mp3', import.meta.url) : originalTheme
  theme.load()
  theme.currentTime = position
  updateMusic()
  showMusicState()
})
reduced.addEventListener('change', () => {
  animate = !reduced.matches
  updateMotion()
})
document.addEventListener('visibilitychange', updateMotion)
document.querySelector('.controls').hidden = false
updateMotion()

if (trailer.showModal) {
  document.querySelector('.play').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    trailer.showModal()
    updateMotion()
    updateMusic()
    video.src = 'https://www.youtube-nocookie.com/embed/_8OIwZPgIKc?playsinline=1&autoplay=1'
  })
  trailer.addEventListener('close', () => {
    video.removeAttribute('src')
    updateMotion()
    updateMusic()
  })
}
