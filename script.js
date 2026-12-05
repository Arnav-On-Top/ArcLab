var velocityInput = document.getElementById("velocity");
var angleInput = document.getElementById("angle");
var velocitySlider = document.getElementById("velocitySlider");
var angleSlider = document.getElementById("angleSlider");
var g = 9.8;
var currentResults = "";
function calculate() {
    var velocity = Number(velocityInput.value);
    var angle = Number(angleInput.value);
    if (velocityInput.value === "" || angleInput.value === "" ||
        velocity < 1 || velocity > 40 ||
        angle < 1 || angle >= 90) {
        alert("Velocity must be between 1 and 40. Angle must be between 1 and 89.");
        return;
    }
    velocitySlider.value = velocity;
    angleSlider.value = angle;
    var radians = angle * Math.PI / 180;
    var height = (velocity * velocity * Math.sin(radians) * Math.sin(radians)) / (2 * g);
    var time = (2 * velocity * Math.sin(radians)) / g;
    var range = (velocity * velocity * Math.sin(2 * radians)) / g;
    document.getElementById("height").innerHTML = height.toFixed(2) + " m";
    document.getElementById("time").innerHTML = time.toFixed(2) + " seconds";
    document.getElementById("range").innerHTML = range.toFixed(2) + " m";
    currentResults =
        "Projectile Motion Results\n" +
        "Initial Velocity: " + velocity + " m/s\n" +
        "Launch Angle: " + angle + " degrees\n" +
        "Maximum Height: " + height.toFixed(2) + " m\n" +
        "Time of Flight: " + time.toFixed(2) + " seconds\n" +
        "Horizontal Range: " + range.toFixed(2) + " m";
    drawGraph(velocity, radians, time, range, height);
}
function drawGraph(velocity, radians, time, range, height) {
    var canvas = document.getElementById("graph");
    var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var left = 50;
    var bottom = 285;
    var scale = 3;
    var dark = document.body.classList.contains("dark");
    var gridColor = dark ? "#526577" : "#dce3e9";
    var textColor = dark ? "#ffffff" : "#000000";
    var axisColor = dark ? "#ffffff" : "#000000";
    ctx.fillStyle = dark ? "#263746" : "#ffffff";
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
    ctx.strokeStyle = "#2874d0";
    ctx.lineWidth = 3;
    ctx.stroke();
    var maxX = left + (range / 2) * scale;
    var maxY = bottom - height * scale;
    ctx.beginPath();
    ctx.arc(maxX, maxY, 5, 0, 2 * Math.PI);
    ctx.fillStyle = "red";
    ctx.fill();
    ctx.font = "13px Arial";
    ctx.fillStyle = dark ? "#ffaaaa" : "red";
    ctx.fillText("Max Height: " + height.toFixed(2) + " m", maxX + 10, maxY - 10);

}
function resetCalculator() {
    velocityInput.value = 20;
    angleInput.value = 45;
    velocitySlider.value = 20;
    angleSlider.value = 45;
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
        var velocity = Number(velocityInput.value);
        var angle = Number(angleInput.value);
        var radians = angle * Math.PI / 180;
        var time = (2 * velocity * Math.sin(radians)) / g;
        var height = (velocity * velocity * Math.sin(radians) * Math.sin(radians)) / (2 * g);
        var range = (velocity * velocity * Math.sin(2 * radians)) / g;
        drawGraph(velocity, radians, time, range, height);
    }
}
velocityInput.addEventListener("input", function() {
    velocitySlider.value = velocityInput.value;
    if (velocityInput.value !== "" && Number(velocityInput.value) >= 1 && Number(velocityInput.value) <= 40) {
        calculate();
    }
});
angleInput.addEventListener("input", function() {
    angleSlider.value = angleInput.value;
    if (angleInput.value !== "" && Number(angleInput.value) >= 1 && Number(angleInput.value) <= 89) {
        calculate();
    }
});
velocitySlider.addEventListener("input", function() {
    velocityInput.value = velocitySlider.value;
    calculate();
});
angleSlider.addEventListener("input", function() {
    angleInput.value = angleSlider.value;
    calculate();
});
calculate();