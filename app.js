const choices = document.querySelectorAll('nav button')
const openLink = document.querySelector('.go')
const copyButton = document.querySelector('#copy')
choices.forEach((button, i) => button.onclick = () => {
  choices.forEach(item => item.setAttribute('aria-pressed', item === button))
  openLink.href = 'https://t.me/webproxy?server=' + button.dataset.host + '.vormx.xyz&secret=dd' + button.dataset.key
  document.querySelector('#qr').src = '/qr' + i + '.png'
  copyButton.textContent = 'Копировать'
})
copyButton.onclick = async () => {
  try {
    await navigator.clipboard.writeText(openLink.href)
    copyButton.textContent = 'Скопировано'
  } catch {
    prompt('Скопируйте ссылку', openLink.href)
  }
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', {updateViaCache:'none'})
