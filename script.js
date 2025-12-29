const canvas = document.querySelector("canvas")

canvas.width = window.innerWidth
canvas.height = window.innerHeight

const ctx = canvas.getContext("2d")
const mousePos = {
    x: null,
    y: null
}

let colorArr = ["#20B2AA", "#EE6352", "#fac05e"]

// From github rotate angle
function rotate(velocity, angle) {
    const rotatedVelocities = {
        x: velocity.x * Math.cos(angle) - velocity.y * Math.sin(angle),
        y: velocity.x * Math.sin(angle) + velocity.y * Math.cos(angle)
    };

    return rotatedVelocities;
}

// From github resolve collison
function resolveCollision(particle, otherParticle) {
    const xVelocityDiff = particle.velocity.x - otherParticle.velocity.x;
    const yVelocityDiff = particle.velocity.y - otherParticle.velocity.y;

    const xDist = otherParticle.x - particle.x;
    const yDist = otherParticle.y - particle.y;

    // Prevent accidental overlap of particles
    if (xVelocityDiff * xDist + yVelocityDiff * yDist >= 0) {

        // Grab angle between the two colliding particles
        const angle = -Math.atan2(otherParticle.y - particle.y, otherParticle.x - particle.x);

        // Store mass in var for better readability in collision equation
        const m1 = particle.mass;
        const m2 = otherParticle.mass;

        // Velocity before equation
        const u1 = rotate(particle.velocity, angle);
        const u2 = rotate(otherParticle.velocity, angle);

        // Velocity after 1d collision equation
        const v1 = { x: u1.x * (m1 - m2) / (m1 + m2) + u2.x * 2 * m2 / (m1 + m2), y: u1.y };
        const v2 = { x: u2.x * (m1 - m2) / (m1 + m2) + u1.x * 2 * m2 / (m1 + m2), y: u2.y };

        // Final velocity after rotating axis back to original location
        const vFinal1 = rotate(v1, -angle);
        const vFinal2 = rotate(v2, -angle);

        // Swap particle velocities for realistic bounce effect
        particle.velocity.x = vFinal1.x;
        particle.velocity.y = vFinal1.y;

        otherParticle.velocity.x = vFinal2.x;
        otherParticle.velocity.y = vFinal2.y;
    }
}

canvas.addEventListener("mouseleave", (e) => {
    mousePos.x = null;
    mousePos.y = null
})


canvas.addEventListener("mousemove", (e) => {
    mousePos.x = e.clientX;
    mousePos.y = e.clientY
})

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min
}

function distance(x1, y1, x2, y2) {
    let xDist = Math.pow((x2 - x1), 2);
    let yDist = Math.pow((y2 - y1), 2);

    return Math.sqrt(xDist + yDist)
}

class Particles {
    constructor(x, y, rad, color) {
        this.x = x;
        this.y = y;
        this.rad = rad;
        this.velocity = {
            x: randomInt(-2, 2),
            y: randomInt(-2, 2)
        }
        this.color = color;
        this.mass = 1;
    }

    draw(fillCol) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.rad, 0, Math.PI * 2, false)
        ctx.fillStyle = fillCol ?? "#0000"
        ctx.fill()
        ctx.lineWidth = 2;
        ctx.strokeStyle = this.color
        ctx.stroke();
        ctx.closePath();
    }

    updateDraw(particles) {
        for (let i = 0; i < particles.length; i++) {
            if (this === particles[i]) continue

            let dist = distance(this.x, this.y, particles[i].x, particles[i].y)
            if (dist < this.rad * 2) resolveCollision(this, particles[i])
        }

        this.x += this.velocity.x
        this.y += this.velocity.y

        if (this.x - this.rad < 0) {
            this.x = this.rad;
            this.velocity.x = -this.velocity.x
        }

        if (this.x + this.rad > canvas.width) {
            this.x = canvas.width - this.rad;
            this.velocity.x = -this.velocity.x
        }

        if (this.y - this.rad < 0) {
            this.y = this.rad;
            this.velocity.y = -this.velocity.y
        }

        if (this.y + this.rad > canvas.height) {
            this.y = canvas.height - this.rad;
            this.velocity.y = -this.velocity.y
        }

        if (mousePos.x !== null && Math.abs(mousePos.x - this.x) <= 100 && Math.abs(mousePos.y - this.y) <= 100) {
            this.draw(this.color)
        } else {
            this.draw()
        }
    }
}

let particlesArr;

function init() {
    particlesArr = []
    for (let i = 0; i < 200; i++) {
        let rad = 10;
        let x = randomInt(rad, canvas.width - rad);
        let y = randomInt(rad, canvas.height - rad);
        let color = colorArr[randomInt(0, colorArr.length)]

        if (i !== 0) {
            for (let j = 0; j < particlesArr.length; j++) {
                let dist = distance(x, y, particlesArr[j].x, particlesArr[j].y)

                if (dist < rad * 2) {
                    x = randomInt(rad, canvas.width - rad);
                    y = randomInt(rad, canvas.height - rad);
                    j = -1
                }
            }
        }

        particlesArr.push(new Particles(x, y, rad, color))
    }
}

init()

function animate() {
    requestAnimationFrame(animate)
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    particlesArr.forEach((particles) => {
        particles.updateDraw(particlesArr)
    })
}

animate()

window.onresize = () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
}