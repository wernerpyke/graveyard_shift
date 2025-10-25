import LevelOne from './level_one'
import LevelTwo from './level_two'
import LevelThree from './level_three'

/**
 * 
 * @param {*} game 
 * @param {*} index 
 */
export function byIndex(game, index) {
    switch(index) {
    case 1:
        return new LevelOne(game)
    case 2:
        return new LevelTwo(game)
    case 3:
        return new LevelThree(game)
    default:
        return new LevelOne(game)
    }
}