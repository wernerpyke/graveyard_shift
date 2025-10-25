import { Calc } from 'pixi-common'

const MOON_Y = 900

const MOON_FROM_X = -120
const MOON_TO_X = 620
const MOON_X_INCREMENT = 1

const MOON_FROM_V = -1
const MOON_V_DELTA_START = 0.02
const MOON_V_DELTA_INCREMENT = -0.000055 // Note: aligns to MOON_X_INCREMENT = 1

const TOTAL_STEPS = Math.abs(MOON_FROM_X - MOON_TO_X) / MOON_X_INCREMENT // 370
const STEPS_PER_PHASE = Math.floor(TOTAL_STEPS / 4)

const FROM_COLOR = { red: 255, green: 255, blue: 255 }
const TO_COLOR = { red: 225, green: 55, blue: 55 }

export default class GamePhases {
    /**
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game
        this.targetDuration = game.level.targetDuration
        this.updateInterval = Math.floor(this.targetDuration / TOTAL_STEPS)

        this.moon = {
            x: MOON_FROM_X,
            xIncrement: MOON_X_INCREMENT,
            v: MOON_FROM_V,
            vIncrement: MOON_V_DELTA_START,
            color: Calc.colorStepper(FROM_COLOR, TO_COLOR, Math.round(TOTAL_STEPS / 4 * 3)) // full color at start of phase 3
        }
        this.step = 0
        this.phase = -1
    }

    display() {
        const sprite = this.game.engine.makeSprite('diorama', 'moon.png')
        const feature = this.game.diorama.addFeature(sprite, { x: this.moon.x, y: MOON_Y })
        sprite.anchor.set(0.5, MOON_FROM_V)
        sprite.tint = this.moon.color.toTint()
        this.moon.feature = feature
    }

    start() {
        // const now = new Date()
        this.timerId = this.game.engine.timer.repeatEvery(this.updateInterval, () => {
            if(!this.update()) {
                // const elapsed = new Date()
                // console.log(`PHASES DONE ${((elapsed - now) / 1000)}`)
                this.game.engine.timer.cancel(this.timerId)
            }
        })
    }

    update() {
        const moon = this.moon
        if(moon.x >= MOON_TO_X) {
            if(this.phase < 4) {
                console.log('GamePhases.update() jump to phase 4')
                this.phase = 4
                this.game.goToPhase(this.phase)
            }
            return false
        }

        moon.x += moon.xIncrement
        moon.v += moon.vIncrement
        moon.vIncrement += MOON_V_DELTA_INCREMENT

        const feature = moon.feature
        this.game.diorama.featureMoveTo(feature, { x: moon.x, y: MOON_Y})
        feature.sprite.anchor.set(0.5, moon.v)

        const color = moon.color
        color.step()
        feature.sprite.tint = color.toTint()

        this.step++
        const phase = Math.floor(this.step / STEPS_PER_PHASE)
        if (phase !== this.phase) {
            this.phase = phase
            // console.log(`GamePhases.update() PHASE:${phase}`)
            this.game.goToPhase(this.phase)
        }

        // console.log(`update() x:${this.moon.x} v:${this.moon.v} y:${Math.round(feature.sprite.x * this.moon.v)}`)
        return true
    }
}