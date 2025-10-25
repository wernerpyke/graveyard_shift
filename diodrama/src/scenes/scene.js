import Features from '../diorama/features'

export default class Scene {
    /**
     * 
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game
        this.features = new Features(game)

        this.playerStartLocation = { x: 250, y: 250 }
    }

    /**
     * @returns {[string]}
     */
    get spriteSheets() {
        return null
    }

    get surfaceSprite() {
        return 'surface.png'
    }

    get foundationSprite() {
        return 'foundation.png'
    }

    get introTitle() {
        return 'SCENE'
    }

    get introDescription() {
        return 'Blah blah blah blah'
    }

    /**
     * @returns {PIXI.Sprite}
     */
    get introImage() {
        return this.game.engine.makeSprite('features', 'gate.png')
    }

    initialise() {

    }
}