var velocityInput = document.getElementById("velocity");
var angleInput = document.getElementById("angle");
var velocitySlider = document.getElementById("velocitySlider");
var angleSlider = document.getElementById("angleSlider");
var planetInput = document.getElementById("planet");
var airResistanceInput = document.getElementById("airResistance");
var airStrengthInput = document.getElementById("airStrength");
var g = 9.8;
var currentResults = "";
var ballTime = 0;
var animationTime = 0;
var animationId;
var isPlaying = false;
var airX = [];
var airY = [];
var airTime = 0;
var airHeight = 0;
var airRange = 0;
var dt = 0.02;
function calculate() {
    var velocity = Number(velocityInput.value);
    var angle = Number(angleInput.value);
    var strength = Number(airStrengthInput.value);
    if (velocityInput.value === "" || angleInput.value === "" ||
        velocity < 1 || velocity > 40 ||
        angle < 1 || angle > 89) {
        alert("Velocity must be between 1 and 40. Angle must be between 1 and 89.");
        return;
    }
    if (airStrengthInput.value === "" || strength < 0 || strength > 5) {
        alert("Air resistance must be between 0 and 5 kg/s.");
        return;
    }
    velocitySlider.value = velocity;
    angleSlider.value = angle;
    g = Number(planetInput.value);
    var radians = angle * Math.PI / 180;
    var height;
    var time;
    var range;
    if (airResistanceInput.checked && strength > 0) {
        simulateAirResistance(velocity, radians);
        height = airHeight;
        time = airTime;
        range = airRange;
    } else {
        height = (velocity * velocity * Math.sin(radians) * Math.sin(radians)) / (2 * g);
        time = (2 * velocity * Math.sin(radians)) / g;
        range = (velocity * velocity * Math.sin(2 * radians)) / g;
    }
    document.getElementById("gravity").innerHTML = g.toFixed(2);
    document.getElementById("height").innerHTML = height.toFixed(2) + " m";
    document.getElementById("time").innerHTML = time.toFixed(2) + " seconds";
    document.getElementById("range").innerHTML = range.toFixed(2) + " m";
    currentResults =
        "Projectile Motion Results\n" +
        "Planet: " + planetInput.options[planetInput.selectedIndex].text + "\n" +
        "Gravity: " + g + " m/s²\n" +
        "Initial Velocity: " + velocity + " m/s\n" +
        "Launch Angle: " + angle + " degrees\n" +
        "Air Resistance: " + (airResistanceInput.checked ? strength + " kg/s" : "OFF") + "\n" +
        "Maximum Height: " + height.toFixed(2) + " m\n" +
        "Time of Flight: " + time.toFixed(2) + " seconds\n" +
        "Horizontal Range: " + range.toFixed(2) + " m";
    drawGraph(velocity, radians, time, range, height);
}
function simulateAirResistance(velocity, radians) {
    airX = [];
    airY = [];
    var x = 0;
    var y = 0;
    var vx = velocity * Math.cos(radians);
    var vy = velocity * Math.sin(radians);
    var strength = Number(airStrengthInput.value);
    var mass = 1;
    airTime = 0;
    airHeight = 0;
    airX.push(x);
    airY.push(y);
    while (y >= 0 && airTime < 60) {
        var previousX = x;
        var previousY = y;
        var ax = -(strength / mass) * vx;
        var ay = -g - (strength / mass) * vy;
        vx = vx + ax * dt;
        vy = vy + ay * dt;
        x = x + vx * dt;
        y = y + vy * dt;
        airTime = airTime + dt;
        if (y > airHeight) {
            airHeight = y;
        }
        if (y < 0) {
            var difference = previousY / (previousY - y);
            x = previousX + (x - previousX) * difference;
            y = 0;
            airTime = airTime - dt + dt * difference;
            airX.push(x);
            airY.push(y);
            break;
        }
        airX.push(x);
        airY.push(y);
    }
    airRange = x;
}
function drawGraph(velocity, radians, time, range, height) {
    var canvas = document.getElementById("graph");
    var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var left = 50;
    var bottom = 285;
    var scale = 3;
    var dark = document.body.classList.contains("dark");
    var gridColor = dark ? "slategray" : "lightgray";
    var textColor = dark ? "white" : "black";
    var axisColor = dark ? "white" : "black";
    ctx.fillStyle = dark ? "darkslategray" : "white";
    ctx.fillRect(0, 0, 600, 340);
    ctx.font = "11px Arial";
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (var i = 0; i <= 16; i++) {
        var x = left + i * 30;
        ctx.beginPath();
        ctx.moveTo(x, 25);
        ctx.lineTo(x, bottom);
        ctx.stroke();
        ctx.fillStyle = textColor;
        ctx.fillText(i * 10, x - 7, bottom + 16);
    }
    for (var i = 0; i <= 8; i++) {
        var y = bottom - i * 30;
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(560, y);
        ctx.stroke();
        ctx.fillStyle = textColor;
        ctx.fillText(i * 10, 22, y + 4);
    }
    ctx.beginPath();
    ctx.moveTo(left, 20);
    ctx.lineTo(left, bottom);
    ctx.lineTo(570, bottom);
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.font = "13px Arial";
    ctx.fillText("Height (m)", 5, 15);
    ctx.fillText("Distance (m)", 480, 325);
    ctx.beginPath();
    if (airResistanceInput.checked && Number(airStrengthInput.value) > 0) {
        for (var i = 0; i < airX.length; i++) {
            var graphX = left + airX[i] * scale;
            var graphY = bottom - airY[i] * scale;
            if (i === 0) {
                ctx.moveTo(graphX, graphY);
            } else {
                ctx.lineTo(graphX, graphY);
            }
        }
    } else {
        for (var i = 0; i <= 100; i++) {
            var t = time * i / 100;
            var x = velocity * Math.cos(radians) * t;
            var y = velocity * Math.sin(radians) * t - 0.5 * g * t * t;
            var graphX = left + x * scale;
            var graphY = bottom - y * scale;
            if (i === 0) {
                ctx.moveTo(graphX, graphY);
            } else {
                ctx.lineTo(graphX, graphY);
            }
        }
    }
    ctx.strokeStyle = "dodgerblue";
    ctx.lineWidth = 3;
    ctx.stroke();
    var maxX;
    if (airResistanceInput.checked && Number(airStrengthInput.value) > 0) {
        var maxIndex = 0;
        for (var i = 0; i < airY.length; i++) {
            if (airY[i] >= height) {
                maxIndex = i;
                break;
            }
        }
        maxX = left + airX[maxIndex] * scale;
    } else {
        maxX = left + (range / 2) * scale;
    }
    var maxY = bottom - height * scale;
    ctx.beginPath();
    ctx.arc(maxX, maxY, 5, 0, 2 * Math.PI);
    ctx.fillStyle = "red";
    ctx.fill();
    ctx.font = "13px Arial";
    ctx.fillStyle = dark ? "lightpink" : "red";
    ctx.fillText("Max Height: " + height.toFixed(2) + " m", maxX + 10, maxY - 10);
    if (isPlaying || ballTime > 0) {
        var ballX;
        var ballY;
        if (airResistanceInput.checked && Number(airStrengthInput.value) > 0) {
            var ballIndex = Math.floor(ballTime / dt);
            if (ballIndex >= airX.length) {
                ballIndex = airX.length - 1;
            }
            ballX = airX[ballIndex];
            ballY = airY[ballIndex];
        } else {
            ballX = velocity * Math.cos(radians) * ballTime;
            ballY = velocity * Math.sin(radians) * ballTime - 0.5 * g * ballTime * ballTime;
        }
        var graphBallX = left + ballX * scale;
        var graphBallY = bottom - ballY * scale;
        ctx.beginPath();
        ctx.arc(graphBallX, graphBallY, 7, 0, 2 * Math.PI);
        ctx.fillStyle = "orange";
        ctx.fill();
    }
}
function resetCalculator() {
    pauseAnimation();
    ballTime = 0;
    velocityInput.value = 20;
    angleInput.value = 45;
    velocitySlider.value = 20;
    angleSlider.value = 45;
    planetInput.value = "9.8";
    airResistanceInput.checked = false;
    airStrengthInput.value = 0.3;
    document.getElementById("airValue").innerHTML = "0.3";
    calculate();
}
function copyResults() {
    if (currentResults === "") {
        alert("Calculate first!");
        return;
    }
    var textArea = document.createElement("textarea");
    textArea.value = currentResults;
    document.body.appendChild(textArea);
    textArea.select();
    try {
        document.execCommand("copy");
        alert("Results copied!");
    } catch (error) {
        alert("Could not copy results.");
    }
    document.body.removeChild(textArea);
}
function toggleTheme() {
    document.body.classList.toggle("dark");
    var button = document.querySelector(".theme-button");
    if (document.body.classList.contains("dark")) {
        button.innerHTML = "Light Mode";
    } else {
        button.innerHTML = "Dark Mode";
    }
    if (currentResults !== "") {
        calculate();
    }
}
function playAnimation() {
    if (isPlaying) {
        return;
    }
    var velocity = Number(velocityInput.value);
    var angle = Number(angleInput.value);
    var strength = Number(airStrengthInput.value);
    if (velocity < 1 || velocity > 40 || angle < 1 || angle > 89 ||
        airStrengthInput.value === "" || strength < 0 || strength > 5) {
        alert("Enter valid values first!");
        return;
    }
    g = Number(planetInput.value);
    var radians = angle * Math.PI / 180;
    if (airResistanceInput.checked && strength > 0) {

        simulateAirResistance(velocity, radians);
        animationTime = airTime;
    } else {
        animationTime = (2 * velocity * Math.sin(radians)) / g;
    }
    if (ballTime >= animationTime) {
        ballTime = 0;
    }
    isPlaying = true;
    animateBall();
}
function animateBall() {
    if (!isPlaying) {
        return;
    }
    var velocity = Number(velocityInput.value);
    var angle = Number(angleInput.value);
    var radians = angle * Math.PI / 180;
    var height;
    var range;
    if (airResistanceInput.checked && Number(airStrengthInput.value) > 0) {
        height = airHeight;
        range = airRange;
    } else {
        height = (velocity * velocity * Math.sin(radians) * Math.sin(radians)) / (2 * g);
        range = (velocity * velocity * Math.sin(2 * radians)) / g;
    }
    ballTime = ballTime + dt;
    if (ballTime >= animationTime) {
        ballTime = animationTime;
        isPlaying = false;
    }
    drawGraph(velocity, radians, animationTime, range, height);
    if (isPlaying) {
        animationId = requestAnimationFrame(animateBall);
    }
}
function pauseAnimation() {
    isPlaying = false;
    cancelAnimationFrame(animationId);
}
function replayAnimation() {
    pauseAnimation();
    ballTime = 0;
    playAnimation();
}
velocityInput.addEventListener("input", function() {
    velocitySlider.value = velocityInput.value;
    if (velocityInput.value !== "" &&
        Number(velocityInput.value) >= 1 &&
        Number(velocityInput.value) <= 40) {
        pauseAnimation();
        ballTime = 0;
        calculate();
    }
});
angleInput.addEventListener("input", function() {
    angleSlider.value = angleInput.value;
    if (angleInput.value !== "" &&
        Number(angleInput.value) >= 1 &&
        Number(angleInput.value) <= 89) {
        pauseAnimation();
        ballTime = 0;
        calculate();
    }
});
velocitySlider.addEventListener("input", function() {
    velocityInput.value = velocitySlider.value;
    pauseAnimation();
    ballTime = 0;
    calculate();
});
angleSlider.addEventListener("input", function() {
    angleInput.value = angleSlider.value;
    pauseAnimation();
    ballTime = 0;
    calculate();
});
planetInput.addEventListener("change", function() {
    pauseAnimation();
    ballTime = 0;
    calculate();
});
airResistanceInput.addEventListener("change", function() {
    pauseAnimation();
    ballTime = 0;
    calculate();
});
airStrengthInput.addEventListener("input", function() {
    document.getElementById("airValue").innerHTML = airStrengthInput.value;
    pauseAnimation();
    ballTime = 0;
    if (airStrengthInput.value !== "" &&
        Number(airStrengthInput.value) >= 0 &&
        Number(airStrengthInput.value) <= 5 &&
        airResistanceInput.checked) {
        calculate();
    }
});
calculate();