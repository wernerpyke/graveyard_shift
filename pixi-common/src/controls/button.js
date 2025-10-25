export default class Button {
    /**
     * 
     * @param {import('../../@types').ButtonConfig} config
     */
    constructor(config) {
        this.onclick = config.onclick
        this.sprite = config.background
        this.sprite.interactive = true
        this.sprite.buttonMode = true

        if(config.content) {
            this.sprite.addChild(config.content)
        }        

        this.sprite.gotoAndStop(0)

        this.pressed = false
        this.sprite.on('pointerdown', () => {
            this.sprite.gotoAndStop(1)
            this.pressed = true
        })
        this.sprite.on('pointerup', () => {
            this.sprite.gotoAndStop(0)
            if (this.pressed) {
                this.onclick()
            }
        })
        this.sprite.on('pointerupoutside', () => {
            this.pressed = false
            this.sprite.gotoAndStop(0)
        })
    }
}