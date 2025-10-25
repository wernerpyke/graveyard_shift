import { Calc } from 'pixi-common'

const TREE =        { collide: { left: 20, right: 50 }, pathBlock: { left: 0, right: 1 } }
const ROCK =        { collide: { left: 30, right: 30 }, pathBlock: { left: 0, right: 0 } }
const ROCK_GIANT_LEFT =   { collide: { left: 50, right: 50 }, pathBlock: { left: 0, right: 0 } }
const ROCK_GIANT_RIGHT =   { collide: { left: 50, right: 50 }, pathBlock: { left: 0, right: 0 } }
const GRAVE =       { collide: { left: 40, right: 40 }, pathBlock: { left: 0, right: 0 } }
const WELL =        { collide: { left: 80, right: 80 }, pathBlock: { left: 0, right: 0 } }
const GATE =        { collide: { left: 80, right: 80 }, pathBlock: { left: 1, right: 1 } }

/*

barrier_horizontal.png

*/

export default class Features {
    /**
     * 
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game
    }

    /**
     * @param {[import('pixi-common').DioramaPoint]} locations
     */
    addSticks(locations) {
        for(let location of locations) {
            this.addFeature('sticks.png', location, ROCK)
        }
    }

    /**
     * @param {[import('pixi-common').DioramaPoint]} locations
     */
    addWells(locations) {
        for(let location of locations) {
            this.addFeature('well.png', location, WELL)
            // const sprite = this.game.engine.makeAnimatedSprite('kite', 'kite')
            // sprite.animationSpeed = 0.2
            // sprite.gotoAndPlay(0)
            // this.game.diorama.addFeature(sprite, location, null)
        }
    }

    /**
     * @param {[import('pixi-common').DioramaPoint]} locations
     */
    addBlocks(locations) {
        for(let location of locations) {
            this.addFeature(`block_${Calc.randomInteger(0, 2)}.png`, location, ROCK)
        }
    }

    /**
     * @param {[import('pixi-common').DioramaPoint]} locations
     */
    addTrees(locations) {
        for(let location of locations) {
            const spriteName = (location.color === 'green') ? 'green_tree' : 'red_tree'
            const sprite = this.game.engine.makeAnimatedSprite('features', spriteName)
            sprite.animationSpeed = 0.2
            sprite.gotoAndPlay(0)
            this.game.diorama.addFeature(sprite, location, TREE)
        }
    }

    addBackdropTrees(locations) {
        for(let location of locations) {
            this.addFeature('backdrop_trees.png', location, null)
        }
    }

    /**
     * @param {[import('pixi-common').DioramaPoint]} locations
     */
    addRocks(locations) {
        for(let location of locations) {
            let spriteName = null
            let collission = ROCK
            if (location.giant) {
                if (location.flipped) {
                    collission = ROCK_GIANT_RIGHT
                    spriteName = `rock_giant_right_${Calc.randomInteger(0, 1)}.png`
                } else {
                    collission = ROCK_GIANT_LEFT
                    spriteName = `rock_giant_left_${Calc.randomInteger(0, 1)}.png`
                }
            } else if (location.small) {
                spriteName = `rock_small_${Calc.randomInteger(0, 1)}.png`
            } else {
                spriteName = `rock_${Calc.randomInteger(0, 1)}.png`
            }
            this.addFeature(spriteName, location, collission)
        }
    }

    /**
     * @param {[import('pixi-common').DioramaPoint]} locations
     */
    addGates(locations) {
        for(let location of locations) {
            const collission = (location.asBackdrop) ? null: GATE
            this.addFeature('gate.png', location, collission)
        }
    }

    /**
     * @param {[import('pixi-common').DioramaPoint]} locations
     */
    addStatues(locations) {
        for(let location of locations) {
            let sprite = this.game.engine.makeSprite('features', `pedestal_${Calc.randomInteger(0, 1)}.png`)
            this.game.diorama.addToSurface(sprite, {
                x: location.x,
                y: (location.y - (sprite.height / 2))
            })
            this.addFeature('statue.png', location, GRAVE)
        }
    }

    /**
     * @param {[import('pixi-common').DioramaPoint]} locations
     */
    addGraves(locations) {
        for(let location of locations) {
            let sprite = this.game.engine.makeSprite('features', `pedestal_${Calc.randomInteger(0, 1)}.png`)
            this.game.diorama.addToSurface(sprite, {
                x: location.x,
                y: (location.y - (sprite.height / 2))
            })
            this.addFeature(`grave_${Calc.randomInteger(0, 2)}.png`, location, GRAVE)
        }
    }

    addFlowers(locations) {
        for(let location of locations) {
            this.addToSurface(`flowers_${Calc.randomInteger(0, 1)}.png`, location)
        }
    }

    addGrass(locations) {
        for(let location of locations) {
            this.addToSurface(`grass_${Calc.randomInteger(0, 3)}.png`, location)
        }
    }

    addLanterns(locations) {
        for(let location of locations) {
            this.addFeature('lantern.png', location, null)
        }
    }

    addToSurface(spriteName, location) {
        const sprite = this.game.engine.makeSprite('features', spriteName)
        this.game.diorama.addToSurface(sprite, location)
    }

    addFeature(spriteName, location, collision) {
        const sprite = this.game.engine.makeSprite('features', spriteName)
        this.game.diorama.addFeature(
            sprite,
            location,
            collision)
    }
}