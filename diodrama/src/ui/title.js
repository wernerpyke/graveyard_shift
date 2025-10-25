export default class Title {
    /**
     * 
     * @param {import('pixi-common').Engine} engine 
     */
    constructor(engine) {
        this.engine = engine
    }

    /**
     * 
     * @param {function} onStartHandler 
     */
    display(onStartHandler) {
        this.onStartHandler = onStartHandler

        this.container = this.engine.addVerticalContainer({
            size: {
                width: 600,
                height: 600,
                portraitWidthPercentage: 0.95,
            },
            position: {
                portraitAtPercentage: 0.5,
                landscapeAtPercentage: 0.8
            },
            slots: 3,
            positions: [
                {  height: 192 },
                {  height: 96 },
                {  height: 140 } // sprite.height = 150
            ]
        })

        this.kanji = this.engine.makeAnimatedSprite('title', 'title_kanji')
        this.english = this.engine.makeSprite('title', 'title_english.png')
        
        this.kanji.animationSpeed = 0.15
        this.kanji.gotoAndStop(0)
        this.kanji.alpha = 0

        this.english.alpha = 0

        this.container.setPosition(0, this.kanji, true, 'bottom', 'center')
        this.container.setPosition(1, this.english, true, 'bottom', 'center')
        
        this.fadeInKanji()
    }

    fadeInKanji() {
        const timerId = this.engine.timer.everyFrame(() => {
            this.kanji.alpha += 0.01
            if (this.kanji.alpha >= 1) {
                this.engine.timer.cancel(timerId)

                this.kanji.alpha = 1
                this.engine.timer.onceAfter(100, () => {
                    this.kanji.gotoAndPlay(0)
                })
        
                this.kanji.onFrameChange = (frame) => {
                    if (frame === 13) {
                        this.kanji.stop()
                        this.fadeInEnglish()
                    }
                }
            }
        })
    }

    fadeInEnglish() {
        const timerId = this.engine.timer.everyFrame(() => {
            this.english.alpha += 0.02
            if (this.english.alpha >= 1) {
                this.engine.timer.cancel(timerId)

                this.english.alpha = 1
                this.displayButtons()
            }
        })
    }

    displayButtons() {
        const start = () => {
            this.engine.remove(this.container)
            this.onStartHandler()
        }

        let button = {
            background: this.engine.makeAnimatedSprite('hud', 'button_bg_blue'),
            content: this.engine.makeSprite('title', 'button_play.png'),
            onclick: start
        }
        button = this.engine.makeButton(button)
        this.container.setPosition(2, button.sprite, true, 'bottom', 'center')

        this.engine.interceptKeyboard(start)
    }
}