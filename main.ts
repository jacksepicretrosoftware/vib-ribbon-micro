/**
 * 0=Run, 1=Jump(A), 2=Dip(B), 3=Spin(A+B)
 */
function drawFrame () {
    basic.clearScreen()
    // 1. Draw the glowing vector tightrope on Row 3 & Obstacles across all 5 columns
    for (let x2 = 0; x2 <= 4; x2++) {
        obs = track[x2]
        if (obs == 0) {
            // Normal tightrope line
            led.plotBrightness(x2, 3, 100)
        } else if (obs == 1) {
            // BLOCK (Button A): Wall rising above the line
            led.plotBrightness(x2, 3, 255)
            led.plotBrightness(x2, 2, 255)
            led.plotBrightness(x2, 1, 255)
        } else if (obs == 2) {
            // PIT (Button B): Gap in Row 3 with dip guide on Row 4
            led.plotBrightness(x2, 4, 255)
        } else if (obs == 3) {
            // LOOP / WAVE (Buttons A+B): Tall ring spanning Rows 0-4
            led.plotBrightness(x2, 0, 255)
            led.plotBrightness(x2, 1, 255)
            led.plotBrightness(x2, 3, 255)
            led.plotBrightness(x2, 4, 255)
        }
    }
    // 2. Draw Vibri at Column 1 based on current pose & evolution form!
    vy = 2
    // Looping (A+B)
    if (vibriPose == 1) {
        // Jumping high (Button A)
        vy = 0
    } else if (vibriPose == 2) {
        // Dipping into pit (Button B)
        vy = 4
    } else if (vibriPose == 3) {
        vy = 1
    }
    led.plotBrightness(1, vy, 255)
    if (vibriForm >= 1 && vy > 0) {
        led.plotBrightness(1, vy - 1, 255)
    }
    if (vibriForm >= 2 && vy > 1) {
        led.plotBrightness(1, vy - 2, 200)
    }
    if (vibriForm == 3) {
        // Super Vibri Angel Wings!
        led.plotBrightness(0, vy, 180)
        led.plotBrightness(2, vy, 180)
    }
}
function handleAction (actionType: number) {
    if (state != "PLAY") {
        return
    }
    vibriPose = actionType
    poseTimer = 2
    currentObs = track[1]
    let targetCol = (currentObs != 0) ? 1 : ((track[2] != 0) ? 2 : -1)
if (targetCol != -1 && track[targetCol] == actionType) {
        track[targetCol] = 0
        streak += 1
        let mult = (vibriForm == 3) ? 2 : 1
score += 10 * mult
        sfxNote(1319, 45)
        if (streak >= 5 && vibriForm < 3) {
            vibriForm += 1
            streak = 0
            sfxEvolve()
        }
    }
    drawFrame()
}
function sfxNote (freq: number, ms: number) {
    music.playTone(freq, ms)
}
function startCourse () {
    sleeping = false
    track = [
    0,
    0,
    0,
    0,
    0
    ]
    vibriForm = 2
    streak = 0
    score = 0
    beatCount = 0
    vibriPose = 0
    if (course == 1) {
        stepDelay = 360
        songLength = 36
        basic.showString("BRONZE")
    } else if (course == 2) {
        stepDelay = 280
        songLength = 48
        basic.showString("SILVER")
    } else {
        stepDelay = 210
        songLength = 60
        basic.showString("GOLD")
    }
    state = "PLAY"
}
// Button A: Wake Vibri & Cycle Courses OR Jump over Block (1)
input.onButtonPressed(Button.A, function () {
    if (state == "MENU") {
        if (sleeping) {
            sleeping = false
            sfxNote(784, 60)
            // Happy wake-up chirp!
            sfxNote(1046, 90)
        } else {
            sfxNote(523, 50)
            course = course % 3 + 1
        }
        showCourseMenu()
    } else {
        handleAction(1)
    }
})
function sfxTrip () {
    music.playTone(185, 90)
    music.playTone(130, 140)
}
function playCourseBeat (step: number) {
    bronzeNotes = [
    523,
    0,
    659,
    0,
    784,
    0,
    659,
    0
    ]
    silverNotes = [
    523,
    659,
    784,
    659,
    880,
    784,
    659,
    587
    ]
    goldNotes = [
    659,
    784,
    1046,
    784,
    880,
    1046,
    1175,
    1046
    ]
    if (course == 1) {
        note = bronzeNotes[step % 8]
    } else if (course == 2) {
        note = silverNotes[step % 8]
    } else {
        note = goldNotes[step % 8]
    }
    if (note > 0) {
        sfxNote(note, 55)
    }
}
// 1999 PS1 Sleeping & Waking Vibri Title Screen
function showCourseMenu () {
    basic.clearScreen()
    // Glowing tightrope across Row 3
    for (let x = 0; x <= 4; x++) {
        led.plotBrightness(x, 3, 100)
    }
    if (sleeping) {
        // Vibri curled up sleeping on the tightrope + blinking floating "Z"
        led.plotBrightness(1, 2, 255)
        led.plotBrightness(2, 2, 255)
        if (menuTick % 2 == 0) {
            led.plotBrightness(3, 1, 140)
        } else {
            led.plotBrightness(4, 0, 180)
        }
    } else {
        // Vibri awake with rabbit ears straight up!
        led.plotBrightness(1, 2, 255)
        led.plotBrightness(1, 1, 255)
        led.plotBrightness(1, 0, 200)
        // 1, 2, or 3 pips on Column 3 for Bronze / Silver / Gold
        for (let i = 0; i <= course - 1; i++) {
            led.plotBrightness(3, 2 - i, 255)
        }
    }
}
function sfxEvolve () {
    music.playTone(523, 60)
    music.playTone(659, 60)
    music.playTone(784, 60)
    music.playTone(1046, 120)
}
// Buttons A + B: Spin through Loop / Wave (3)
input.onButtonPressed(Button.AB, function () {
    if (state == "PLAY") {
        handleAction(3)
    }
})
// Button B: Start Course OR Dip through Pit (2)
input.onButtonPressed(Button.B, function () {
    if (state == "MENU") {
        sfxEvolve()
        startCourse()
    } else {
        handleAction(2)
    }
})
let menuTick = 0
let note = 0
let goldNotes: number[] = []
let silverNotes: number[] = []
let bronzeNotes: number[] = []
let beatCount = 0
let score = 0
let streak = 0
let currentObs = 0
let poseTimer = 0
let vibriPose = 0
let vy = 0
let obs = 0
let vibriForm = 0
let track: number[] = []
let songLength = 0
let stepDelay = 0
let course = 0
let sleeping = false
let state = ""
// VIB-RIBBON (1999 PS1 Vector Demake + Sleeping Vibri Menu | V1 + V2 Safe)
// "MENU" or "PLAY"
state = "MENU"
sleeping = true
// 1=Bronze, 2=Silver, 3=Gold
course = 1
stepDelay = 340
songLength = 40
// Obstacles on the 5 columns (0=None, 1=Block [A], 2=Pit [B], 3=Loop/Wave [A+B])
track = [
0,
0,
0,
0,
0
]
// Vibri form: 3=Super Vibri, 2=Rabbit Vibri, 1=Frog Vibri, 0=Worm Vibri
vibriForm = 2
// 1999 PS1 Vector Boot Splash -> Sleeping Vibri!
sfxEvolve()
basic.showString("VIB-RIBBON")
sleeping = true
showCourseMenu()
// Main Loop: Animates Sleeping Vibri on Menu OR Runs Rhythm Course in Play!
basic.forever(function () {
    if (state == "MENU") {
        if (sleeping) {
            menuTick += 1
            showCourseMenu()
            basic.pause(450)
        } else {
            basic.pause(150)
        }
    } else if (state == "PLAY") {
        beatCount += 1
        playCourseBeat(beatCount)
        if (poseTimer > 0) {
            poseTimer += -1
            if (poseTimer == 0) {
                vibriPose = 0
            }
        }
        if (track[1] != 0) {
            sfxTrip()
            streak = 0
            vibriForm += -1
            track[1] = 0
            if (vibriForm < 0) {
                basic.showString("GAME OVER")
                basic.showNumber(score)
                sleeping = true
                state = "MENU"
                showCourseMenu()
                return
            }
        }
        for (let x3 = 0; x3 <= 3; x3++) {
            track[x3] = track[x3 + 1]
        }
        if (beatCount < songLength - 4 && beatCount % 3 == 0 && track[3] == 0) {
            let maxObs = (course == 1) ? 2 : 3
track[4] = randint(1, maxObs)
        } else {
            track[4] = 0
        }
        if (beatCount >= songLength) {
            sfxEvolve()
            basic.showString("CLEAR!")
            basic.showNumber(score)
            sleeping = true
            state = "MENU"
            showCourseMenu()
            return
        }
        drawFrame()
        basic.pause(stepDelay)
    }
})
