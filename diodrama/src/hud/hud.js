export default class HUD {
    /**
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game
    }

    display() {
        this.container = this.game.diorama.container // TODO - Yuck, see Diorama.buildBorder()

        const engine = this.game.engine
        const availableWidth = this.game.diorama.visibleBounds.width
        const x = 10
        const y = 20

        this.life = engine.makeAnimatedSprite('hud', 'hud_life')
        this.life.anchor.set(0, 0.5)
        this.life.position.set(x, y)
        this.container.addChild(this.life)

        this.energy = engine.makeAnimatedSprite('hud', 'hud_energy')
        this.energy.anchor.set(0, 0)
        this.energy.position.set(x, this.life.y + (this.life.height / 2))
        this.container.addChild(this.energy)

        if (this.life.width > (availableWidth * 0.5)) {
            const scale = (availableWidth * 0.45) / this.life.width
            this.life.scale.x = this.life.scale.y = scale
            this.energy.scale.x = this.energy.scale.y = scale
        }

        this.update()
    }

    displayBossLife() {
        const container = this.game.diorama.container

        const availableWidth = this.game.diorama.visibleBounds.width
        const x = availableWidth - 10
        const y = 20
        
        this.bossLife = this.game.engine.makeAnimatedSprite('hud', 'hud_enemy_life')

        this.bossLife.anchor.set(1, 0.5)
        this.bossLife.position.set(x, y)
        container.addChild(this.bossLife)

        if (this.bossLife.width > (availableWidth * 0.5)) {
            const scale = (availableWidth * 0.45) / this.bossLife.width
            this.bossLife.scale.x = this.bossLife.scale.y = scale
        }
        this.update()
    }

    hideBossLife() {
        const container = this.game.diorama.container
        if (this.bossLife) {
            container.removeChild(this.bossLife)
            this.bossLife = null
        }
    }

    update(bannerSprite = null) {
        if (bannerSprite) {
            if (this.banner) {
                console.log('HUD.update() already displaying banner')
                this._doUpdate()
                return
            }
    
            this.banner = this.game.engine.makeAnimatedSprite('hud', bannerSprite)
            this.banner.anchor.set(0, 0)
            this.banner.position.x = 10
            this.banner.position.y = 0
    
            this.banner.scale.x = this.banner.scale.y = 1
            this.container.addChild(this.banner)
            
            this.banner.animationSpeed = 0.5
            this.banner.gotoAndPlay(0)
            this.banner.onFrameChange = (frame) => {
                if (frame === 7) {
                    this.banner.stop()
                    this.banner.onFrameChange = null
                    this.container.removeChild(this.banner)
                    this.banner = null

                    this._doUpdate()
                }
            }
        } else {
            this._doUpdate()
        }
    }

    _doUpdate() {
        const life = Math.floor(this.game.state.health)
        this.life.gotoAndStop(life)

        const energy = Math.floor(this.game.state.energy)
        this.energy.gotoAndStop(energy)

        if (this.bossLife) {
            const bossHealth = Math.floor(this.game.state.bossHealth)
            this.bossLife.gotoAndStop(bossHealth)
        }
    }
}