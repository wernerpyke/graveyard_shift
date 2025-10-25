const MAX_WIDTH = 320
const ICON_WIDTH = 90
const TITLE_WIDTH = 200
const TEXT_COLOR = 0x292829


export default class Rewards {
    /**
     * 
     * @param {import('../game').default} game
     */
    constructor(game) {
        this.game = game
        this.engine = game.engine
    }

    display() {
        const engine = this.engine

        this.container = engine.addVerticalContainer({
            size: {
                height: 600,
                width: 400,
                portraitWidthPercentage: 0.95,
            },
            position: {
                portraitAtPercentage: 0.2,
                landscapeAtPercentage: 0.2
            },
            background: {
                spriteSheet: 'rewards',
                sprite: 'rewards_background.png'
            },
            slots: 5,
            positions: [
                {  height: 90 },
                {  height: 110 },
                {  height: 110 },
                {  height: 110 },
                {  height: 110 }
            ]
        })
        this._showRewards()
    }

    done() {
        this.engine.remove(this.container)
    }

    _showRewards() {
        this.container.clearAll()

        // const title = this.engine.makeSprite('rewards', 'rewards_title.png')
        // const scale = TITLE_WIDTH / title.width
        // title.scale.set(scale, scale)

        const title = this.engine.makeText('Prayers', {
            size: 28, align: 'center'
        })
        this.container.setPosition(0, title, true, 'center', 'center')
        
        const healthIcon = 'rewards_health.png'
        const healthLabel = 'Restore\nfull health'
        this.healthButton = this._addButton(1, healthIcon, healthLabel,
            () => {
                const description = 'Restore full health,\nfrom 4/6'
                this._showDetail(Rewards.TYPE.HEALTH, healthIcon, healthLabel, description)
            })
        
        const dashIcon = 'rewards_dash.png'
        const dashLabel = 'Increase\ndash distance'
        this.dashButton = this._addButton(2, dashIcon, dashLabel,
            () => {
                const description = 'Increase the distance\nthat the guy\ncan travel\nin one dash by 10%'
                this._showDetail(Rewards.TYPE.DASH, dashIcon, dashLabel, description)
            })
        
        const blockIcon = 'rewards_block.png'
        const blockLabel = 'Increase\nblock duration'
        this.blockButton = this._addButton(3, blockIcon, blockLabel,
            () => {
                const description = 'Increase how long\nthe guy\ncan block by 10%'
                this._showDetail(Rewards.TYPE.BLOCK, blockIcon, blockLabel, description)
            })

        const luckIcon = 'rewards_luck.png'
        const luckLabel = 'Heaven\'s favor'
        this.luckButton = this._addButton(4, luckIcon, luckLabel,
            () => {
                const description = 'Fancy gifts from\nheaven\nshowering down\nupon you'
                this._showDetail(Rewards.TYPE.LUCK, luckIcon, luckLabel, description)
            })

        const fadeIn = [
            this.healthButton.sprite,
            this.dashButton.sprite,
            this.blockButton.sprite,
            this.luckButton.sprite
        ]
        this.engine.fadeIn(fadeIn, 800)
        // .then(() => {
        //     // console.log('Rewards fadeIn done')
        // })
    }

    /**
     * 
     * @param {Rewards.TYPE} type 
     * @param {*} iconSprite 
     * @param {*} labelText 
     * @param {*} descriptionText 
     */
    _showDetail(type, iconSprite, labelText, descriptionText) {
        const engine = this.engine
        const container = this.container

        container.clearAll()
        
        const icon = engine.makeSprite('rewards', iconSprite)
        icon.width = icon.height = ICON_WIDTH
        container.setPosition(0, icon, true, 'bottom', 'center')
        
        const label = engine.makeText(labelText, { colorHex: TEXT_COLOR, size: 22, align: 'center' })
        container.setPosition(1, label, true, 'center', 'center')

        const description = engine.makeText(descriptionText, { colorHex: TEXT_COLOR, size: 16, align: 'center' })
        description.width = MAX_WIDTH
        container.setPosition(2, description, true, 'top', 'center')

        let back = engine.makeAnimatedSprite('hud', 'button_back')
        back = engine.makeButton({
            background: back,
            onclick: this._showRewards.bind(this)
        })
        back.sprite.anchor.set(0, 0.5)
        back.sprite.x = 40 // TODO - not ok on iPhone 6

        let ok = engine.makeAnimatedSprite('rewards', 'rewards_ok_button')
        const okText = engine.makeText('Accept', { colorHex: TEXT_COLOR, size: 18 })
        okText.x = (ok.width / 2)
        ok = engine.makeButton({
            background: ok,
            content: okText,
            onclick: () => {
                this.game.applyRewardAndProceed(type)
            }
        })
        ok.sprite.anchor.set(0, 0.5)
        ok.sprite.x = back.sprite.x + back.sprite.width + 20 // TODO - not ok on iPhone 6

        const buttons = engine.makeContainer()
        buttons.addChild(back.sprite)
        buttons.addChild(ok.sprite)

        container.setPosition(4, buttons, true, 'center', 'left')
        this.engine.fadeIn(buttons, 800)
    }

    _addButton(position, icon, text, onclick) {
        const engine = this.engine
        const content = engine.makeContainer()

        icon = engine.makeSprite('rewards', icon)
        content.addChild(icon)

        const label = engine.makeText(text, { colorHex: TEXT_COLOR, size: 8 })
        label.anchor.set(0, 0.5)
        label.x = icon.x + (icon.width/2) + 5
        content.addChild(label)
        
        content.x = -64

        const button = engine.makeButton({
            background: engine.makeAnimatedSprite('rewards', 'rewards_button'),
            content: content,
            onclick: onclick
        })

        const scale = MAX_WIDTH / button.sprite.width
        button.sprite.scale.set(scale, scale)

        this.container.setPosition(position, button.sprite, true, 'center', 'center')

        return button
    }
}
Rewards.TYPE = {
    HEALTH: 0,
    DASH: 1,
    BLOCK: 2,
    LUCK: 3
}