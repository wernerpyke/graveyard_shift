export default class LevelIntro {
    /**
     * @param {import('pixi-common').Engine} engine
     * @param {import('../levels/level').default} level
     */
    constructor(engine, level) {
        this.engine = engine
        this.level = level
    }

    /**
     * 
     * @param {function} onGoHandler 
     */
    display(onGoHandler) {
        this.onGoHandler = onGoHandler

        const engine = this.engine
        
        const go = () => { 
            engine.remove(this.container)
            this.onGoHandler()  
        }
        engine.interceptKeyboard(go)

        this.container = engine.addVerticalContainer({
            size: {
                width: 600,
                height: 600,
                portraitWidthPercentage: 0.95,
            },
            position: {
                portraitAtPercentage: 0.5,
                landscapeAtPercentage: 0.8
            },
            slots: 4,
            positions: [
                {  height: 180 }, // Image
                {  height: 82 },  // Title
                {  height: 100 },  // Description
                {  height: 140 }  // Go - sprite.height = 150
            ]
        })

        const image = this.level.scene.introImage
        let scale = 180 / image.height
        image.scale.set(scale, scale)
        this.container.setPosition(0, image, true, 'top', 'center')

        const title = engine.makeText(this.level.scene.introTitle, { size: 20 })
        this.container.setPosition(1, title, true, 'center', 'center')

        const description = engine.makeText(this.level.scene.introDescription, { size: 16 })
        this.container.setPosition(2, description, true, 'top', 'center')

        let button = engine.makeAnimatedSprite('hud', 'button_forward')
        button = this.engine.makeButton({
            background: button,
            onclick: go
        })
        button.sprite.anchor.set(0, 0.5)
        
        const guy = engine.makeAnimatedSprite('guy', 'guy')
        guy.animationSpeed = 0.2
        guy.gotoAndPlay(46)
        guy.onFrameChange = (frame) => { if (frame === 50) { guy.gotoAndPlay(46) } }

        scale = button.sprite.height * 1.2 / guy.height
        guy.scale.set(scale, scale)

        button.sprite.x = (guy.width / 2) + 40

        const bottom = engine.makeContainer()
        bottom.addChild(guy)
        bottom.addChild(button.sprite)

        this.container.setPosition(3, bottom, true, 'center', 'center')
        bottom.x = 200

        engine.fadeIn(this.container, 800)
    }
}