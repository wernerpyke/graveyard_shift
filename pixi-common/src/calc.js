export default class Calc {

}

Calc.random = (from, to) => {
    if (from > 0) {
        return (Math.random() * to) + from
    } else {
        return Math.floor(Math.random() * (to-from+1)) + from
    }
}

Calc.randomInteger = (from, to) => {
    const result = Math.floor(Math.random() * (to - from + 1)) + from

    if ((result >= from) && (result <= to)) {
        // console.log(`Calc.randomInteger() ok => ${result}`)
    } else {
        console.error(`Calc.randomInteger() bad from:${from} to:${to} => ${result}`)
    }

    return result
}
  
Calc.shuffle = (array) => {
    /* Randomize array in-place using Durstenfeld shuffle algorithm */
    for (let i = (array.length - 1); i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1))
        var temp = array[i]
        array[i] = array[j]
        array[j] = temp
    }
    return array
}
  
Calc.randomBoolean = (percentageLikelihood = 50) => {
    const random = Calc.random(0, 100)
    // log.debug(`Calc.randomBoolean() random:${random} <= percentageLikelihood:${percentageLikelihood} return:${(random <= percentageLikelihood)}`)
    return random <= percentageLikelihood
}


Calc.colorStepper = (from, to, steps) => {
    return new ColorStepper(from, to, steps)
}
Calc.locationStepper = (from, to, steps) => {
    return new LocationStepper(from, to, steps)
}

Calc.distance = (from, to) => {
    // console.log(`Calc.distance() from:${from.x}|${from.y} to:${to.x}|${to.y}`)
    const distance = Math.round(Math.hypot(to.x-from.x, to.y-from.y))
    return distance
}

Calc.angle = (from, to) => {
    const dy = to.y - from.y
    const dx = to.x - from.x

    let theta = Math.atan2(dy, dx) // range (-PI, PI]
    theta *= 180 / Math.PI // rads to degs, range (-180, 180]
    // if (theta < 0) theta = 360 + theta // range [0, 360)
    return theta + 90
}

/**
 * @param {number} index 
 * @param {number} ofMax 
 */
function easeInCirc(index, ofMax) {
    const x = index / ofMax
    return index * (1 - Math.sqrt(1 - Math.pow(x, 2)))
}

/*
function easeOutExpo(x) {
    return x === 1 ? 1 : 1 - Math.pow(2, -10 * x)
}

function easeOutSine(x) {
    return Math.sin((x * Math.PI) / 2)
}

function easeInSine(x) {
    return 1 - Math.cos((x * Math.PI) / 2)
}
*/

class LocationStepper {
    /**
     * @param {{x: number, y: number, v: number, s: number}} from 
     * @param {{x: number, y: number, v: number, s: number}} to 
     * @param {number} steps 
     */
    constructor(from, to, steps) {
        this.from = from
        this.to = to
        this.steps = steps
        this.direction = {
            up: from.y < to.y,
            down: from.y > to.y,
            left: from.x > to.x,
            right: from.x < to.x
        }
        this.hasArrived = false

        this.xIncrement = Math.abs(from.x - to.x) / steps
        this.yIncrement = Math.abs(from.y - to.y) / steps
        
        if (this.direction.left) {
            this.xIncrement *= -1
        }
        if (this.direction.down) {
            this.yIncrement *= -1
        }

        if(from.v) {
            const toV = (to.v) ? to.v : from.v
            this.vIncrement = Math.abs(from.v - toV) / steps    
            if (from.v > toV) {
                this.vIncrement *= -1
            }
        }
        if (from.s) {
            const toS = (to.s) ? to.s : from.s
            this.sIncrement = Math.abs(from.s - toS) / steps    
            if (from.s > toS) {
                this.sIncrement *= -1
            }
        }

        this.stepIndex = 0
    }

    /**
     * @returns {{x: number, y: number, v: number, s: number}}
     */
    step() {
        if (this.hasArrived) {
            return this.to
        } else if (this.stepIndex >= this.steps) {
            this.hasArrived = true
            return this.to
        }

        this.stepIndex++
        const at = { x: this.from.x, y: this.from.y, v: this.from.v }
        
        at.x += Math.round(this.xIncrement * this.stepIndex)
        at.y += Math.round(this.yIncrement * this.stepIndex)
        at.v += this.vIncrement * easeInCirc(this.stepIndex, this.steps)
        at.s = this.from.s + (this.sIncrement * easeInCirc(this.stepIndex, this.steps))

        let xArrived = false
        if (Math.abs(at.x - this.to.x) <= Math.round(this.xIncrement)) {
            at.x = this.to.x
            xArrived = true
        }

        let yArrived = false
        if (Math.abs(at.y - this.to.y) <= Math.round(this.yIncrement)) {
            at.y = this.to.y
            yArrived = true
        }

        let vArrived = false
        if (this.from.v) {
            if (Math.abs(at.v - this.to.v) < this.vIncrement) {
                at.v = this.to.v
                vArrived = true
            }
        } else {
            vArrived = true
        }

        if (xArrived && yArrived && vArrived) {
            // console.log('LocationStepper.step() HAS ARRIVED')
            this.hasArrived = true
        }

        return at
    }
}

class ColorStepper {
    /**
     * @param {{ red: number, green: number, blue: number }} from 
     * @param {{ red: number, green: number, blue: number }} to 
     * @param {number} steps 
     */
    constructor(from, to, steps) {
        this.from = from
        this.to = to
        this.steps = steps
        this.color = { red: from.red, green: from.green, blue: from.blue }

        this.rIncrement = (to.red - from.red) / steps
        this.gIncrement = (to.green - from.green) / steps
        this.bIncrement = (to.blue - from.blue) / steps
        this.stepped = 0

        // console.log(`RollColor() rI:${this.rIncrement} gI:${this.gIncrement} bI:${this.bIncrement}`)
    }

    step() {
        if (this.stepped >= this.steps) {
            // console.log(`RollColor.step() DONE R:${this.color.red} G:${this.color.green} B:${this.color.blue}`)
            return // done
        }
        this.stepped++
        this.color.red = Math.round(this.from.red + (this.rIncrement * this.stepped))
        this.color.green = Math.round(this.from.green + (this.gIncrement * this.stepped))
        this.color.blue = Math.round(this.from.blue + (this.bIncrement * this.stepped))
        
        // console.log(`RollColor.step() ${this.stepped} R:${this.color.red} G:${this.color.green} B:${this.color.blue}`)
    }

    /**
     * @returns {number}
     */
    toTint() {
        let r = this.color.red.toString(16)
        let g = this.color.green.toString(16)
        let b = this.color.blue.toString(16)
        r = (r.length === 1) ? `0${r}` : r
        g = (g.length === 1) ? `0${g}` : g
        b = (b.length === 1) ? `0${b}` : b
        return parseInt(`0x${r}${g}${b}`, 16)
    }
}