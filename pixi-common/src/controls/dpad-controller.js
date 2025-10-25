
export default class DPadController {
    /**
     * 
     * @param {import('../../@types').DPadControllerConfig} config 
     * @param {import('../../@types').Engine} engine 
     * @param {import('../../@types').ControllerHandler} handler
     */
    constructor(config, engine, handler) {
        this.handler = handler
        this.sendCancel = handler.sendCancel

        this.dpad = engine.makeAnimatedSprite(config.spriteSheet, config.dPadSprite)
        this.dpad.gotoAndStop(DPadController.DPAD_STATES.NEUTRAL)

        this.buttonOne = engine.makeAnimatedSprite(config.spriteSheet, config.buttonOneSprite)
        this.buttonTwo = engine.makeAnimatedSprite(config.spriteSheet, config.buttonTwoSprite)

        this.container = engine.addHorizontalContainer({
            size: config.size,
            position: config.position,
            positions: [
                { width: 20 },
                { width: this.dpad.width },
                { width: 0 },
                { width: Math.round(this.buttonOne.width * 1.4) },
                { width: Math.round(this.buttonOne.width * 1.4) },
                { width: 20 }
            ]
        })

        this.container.setPosition(1, this.dpad, true, 'center', 'center')
        this.container.setPosition(3, this.buttonTwo, true, 'center', 'center')
        this.container.setPosition(4, this.buttonOne, true, 'center', 'center')

        this.makeDPad()

        this.makeButton(this.buttonOne, 
            ()=> { this.handler.actionOne(false) },
            () => { if (this.sendCancel) { this.handler.actionOne(true) } })
        this.makeButton(this.buttonTwo, 
            ()=> { this.handler.actionTwo(false) },
            () => { if (this.sendCancel) { this.handler.actionTwo(true) } })
    }

    enable() {
        console.log('TODO DPadController.enable()')
    }

    makeDPad() {
        this.dpad.interactive = true
        this.dpad.buttonMode = true
        this.dpadSelectStarted = false
        this.dPadState = DPadController.DPAD_STATES.NEUTRAL

        this.dpad.on('pointerdown', event => { 
            this.dpadSelectStarted = true
            this.updateDPadState(event)
        })

        const endSelect = () => {
            this.dpadSelectStarted = false
            if (this.sendCancel) {
                this.sendHandlerState(this.dPadState, true)
            }
            this.dPadState = DPadController.DPAD_STATES.NEUTRAL
            this.dpad.gotoAndStop(DPadController.DPAD_STATES.NEUTRAL)
        }

        this.dpad.on('pointermove', event => { 
            if (this.dpadSelectStarted) {
                this.updateDPadState(event)
            }
        })

        this.dpad.on('pointerup', endSelect)
        this.dpad.on('pointerupoutside', endSelect)
    }

    /**
     * @param {PIXI.AnimatedSprite} sprite
     */
    makeButton(sprite, downHandler, upHandler) {
        sprite.interactive = true
        sprite.buttonMode = true
        sprite.on('pointerdown', () => { 
            sprite.gotoAndStop(DPadController.BUTTON_STATES.DOWN)
            downHandler()
        })

        const endSelect = () => {
            sprite.gotoAndStop(DPadController.BUTTON_STATES.UP)
            upHandler()
        }
        sprite.on('pointerup', endSelect)
        sprite.on('pointerupoutside', endSelect)
    }

    updateDPadState(event) {
        const location = event.data.getLocalPosition(this.dpad)
        location.x += this.dpad.width / 2
        location.y += this.dpad.height / 2
            
        // console.log(`DPad updateDPadState() x:${Math.round(location.x)} y:${Math.round(location.y)}`)

        let newState = null
        if (between(location.x, 40, 80) && between(location.y, 40, 80)) {
            // console.log('CENTER')
            newState = DPadController.DPAD_STATES.NEUTRAL
        } else if (between(location.x, 40, 80) && between(location.y, 0, 40)) {
            // console.log('UP')
            newState = DPadController.DPAD_STATES.UP
        } else if (between(location.x, 40, 80) && between(location.y, 80, 120)) {
            // console.log('DOWN')
            newState = DPadController.DPAD_STATES.DOWN
        } else if (between(location.x, 0, 40) && between(location.y, 40, 80)) {
            // console.log('LEFT')
            newState = DPadController.DPAD_STATES.LEFT
        } else if (between(location.x, 80, 120) && between(location.y, 40, 80)) {
            // console.log('RIGHT')
            newState = DPadController.DPAD_STATES.RIGHT
        }

        // console.log(`DPad updateDPadState() newState:${newState} dPadState:${this.dPadState}`)

        if ((newState) && (newState !== this.dPadState)) {
            this.sendHandlerState(this.dPadState, true)
            this.dPadState = newState
            this.sendHandlerState(newState, false)
        }
        this.dpad.gotoAndStop(this.dPadState)
    }

    sendHandlerState(state, canceled) {
        // console.log(`DPad sendHandlerState() state:${state} canceled:${canceled}`)

        switch(state) {
        case DPadController.DPAD_STATES.UP:
            this.handler.up(canceled)
            break
        case DPadController.DPAD_STATES.DOWN:
            this.handler.down(canceled)
            break
        case DPadController.DPAD_STATES.LEFT:
            this.handler.left(canceled)
            break
        case DPadController.DPAD_STATES.RIGHT:
            this.handler.right(canceled)
            break
        }
    }
}
DPadController.DPAD_STATES = {
    NEUTRAL: 0,
    UP: 1,
    DOWN: 2,
    LEFT: 3,
    RIGHT: 4
}
DPadController.BUTTON_STATES = {
    UP: 0,
    DOWN: 1
}

function between(value, lower, higher) {
    return (value > lower) && (value < higher)
}