export default class Keyboard {
    /**
     * @param {import('../@types').ControllerHandler} handler 
     */
    constructor(handler) {
        this.handler = handler
        this.downListener = (e) => { this.keyDown(e) }
        window.addEventListener('keydown', this.downListener, false)

        if(handler.sendCancel) {
            this.upListener = (e) => { this.keyUp(e) }
            window.addEventListener('keyup', this.upListener, false)
        }

        this.keysSent = {
            up: false,
            down: false,
            left: false,
            right: false,
            actionOne: false,
            actionTwo: false
        }
    }

    intercept(handler) {
        this.interceptHandler = handler
    }

    detach() {
        // Detach event listeners
        window.removeEventListener('keydown', this.downListener)
        
        if (this.upListener) {
            window.removeEventListener('keyup', this.upListener)
        }
    }

    /**
     * @param {KeyboardEvent} event 
     */
    keyDown(event) {
        // console.log(`Keyboard.keyDown() code:${event.code}`)

        if(this.interceptHandler) {
            this.interceptHandler()
            if(!this.handler.sendCancel) {
                this.interceptHandler = null
            }
            return
        }

        switch (event.code) {
        case 'ArrowUp':
        case 'KeyW':
            if (!this.keysSent.up) {
                this.keysSent.up = true
                this.handler.up(false)
            }
            break
        case 'ArrowDown':
        case 'KeyS':
            if (!this.keysSent.down) {
                this.keysSent.down = true
                this.handler.down(false)
            }
            break
        case 'ArrowLeft':
        case 'KeyA':
            if (!this.keysSent.left) {
                this.keysSent.left = true
                this.handler.left(false)
            }
            break
        case 'ArrowRight':
        case 'KeyD':
            if (!this.keysSent.right) {
                this.keysSent.right = true
                this.handler.right(false)
            }
            break
        case 'KeyC':
        case 'KeyK':
        case 'Space':    
            if (!this.keysSent.actionOne) {
                this.keysSent.actionOne = true
                this.handler.actionOne(false)
            }
            break
        case 'KeyX':
        case 'KeyL':
            if (!this.keysSent.actionTwo) {
                this.keysSent.actionTwo = true
                this.handler.actionTwo(false)
            }
            break
        default:
        }
    }

    /**
     * @param {KeyboardEvent} event 
     */
    keyUp(event) { // eslint-disable-line no-unused-vars
        if(this.interceptHandler) {
            this.interceptHandler = null
            return
        }

        switch (event.code) {
        case 'ArrowUp':
        case 'KeyW':
            this.handler.up(true)
            this.keysSent.up = false
            break
        case 'ArrowDown':
        case 'KeyS':
            this.handler.down(true)
            this.keysSent.down = false
            break
        case 'ArrowLeft':
        case 'KeyA':
            this.handler.left(true)
            this.keysSent.left = false
            break
        case 'ArrowRight':
        case 'KeyD':
            this.handler.right(true)
            this.keysSent.right = false
            break
        case 'KeyC':
        case 'KeyK':
        case 'Space':    
            this.handler.actionOne(true)
            this.keysSent.actionOne = false
            break
        case 'KeyX':
        case 'KeyL':
            this.handler.actionTwo(true)
            this.keysSent.actionTwo = false
            break
        default:
        }
    }
}