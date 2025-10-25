export default class log {
    
}
log.debug = (str) => {
    console.log(`DEBUG: ${str}`)
}
log.error = (error) => {
    let message = `ERROR: ${error}`

    console.error(message)
    if (error.stack) {
        console.error(error.stack)
        message = `${message}\n${error.stack}`
    }

    let p = document.getElementById('errorText')
    if (!p) {
        const app = document.getElementById('app')
        p = document.createElement('p')
        p.id = 'errorText'
        p.innerHTML = message
        p.onclick = () => { app.removeChild(p) }

        app.appendChild(p)
    } else {
        p.innerHTML = `${p.innerHTML}<br/>${message}`
    }
}