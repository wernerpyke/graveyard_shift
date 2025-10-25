import { Ease } from 'pixi-ease'

/**
 * 
 * @param {PIXI.Sprite} sprite 
 * @param {import('../@types').AnimationConfig} config 
 */
export async function move(sprite, config) {
    config.duration = (config.duration > 0) ? config.duration : 400

    const easeConfig = {
        x: config.to.x,
        y: config.to.y
        // rotation: options.rotation
    }

    const ease = new Ease({ duration: config.duration, ease: 'easeInOutQuad' })
    return new Promise(resolve => {
        ease.add(sprite, easeConfig)
            /*
            .on('each', () => {
                scale.update()
            })
            */
            .once('complete', () => { 
                resolve()
            })
    })
}