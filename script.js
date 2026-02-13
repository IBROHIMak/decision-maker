let options = [];
let history = [];
let isSpinning = false;

const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinSound = document.getElementById('spinSound');

// Ranglar
const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];

// Sahifa yuklanganda
window.onload = function() {
    loadHistory();
    loadSavedOptions();
    drawWheel();
    
    // Enter tugmasi bilan qo'shish
    document.getElementById('optionInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addOption();
        }
    });
};

function loadSavedOptions() {
    const saved = localStorage.getItem('savedOptions');
    if (saved) {
        options = JSON.parse(saved);
        updateOptionsList();
        drawWheel();
    }
}

function addOption() {
    const input = document.getElementById('optionInput');
    const value = input.value.trim();
    
    if (value) {
        if (!options.includes(value)) {
            options.push(value);
            input.value = '';
            updateOptionsList();
            drawWheel();
        } else {
            alert('Bu variant allaqachon qo\'shilgan!');
        }
    }
}

function removeOption(index) {
    options.splice(index, 1);
    updateOptionsList();
    drawWheel();
}

function updateOptionsList() {
    const list = document.getElementById('optionsList');
    list.innerHTML = '';
    
    options.forEach((option, index) => {
        const tag = document.createElement('div');
        tag.className = 'option-tag';
        tag.innerHTML = `
            <span>${option}</span>
            <span class="remove" onclick="removeOption(${index})">✕</span>
        `;
        list.appendChild(tag);
    });
}

function drawWheel(rotation = 0) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 180;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (options.length === 0) {
        ctx.fillStyle = '#ddd';
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.fillStyle = '#999';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Variant qo\'shing', centerX, centerY);
        return;
    }
    
    const anglePerOption = (2 * Math.PI) / options.length;
    
    options.forEach((option, index) => {
        const startAngle = rotation + index * anglePerOption;
        const endAngle = startAngle + anglePerOption;
        
        // Sektor chizish
        ctx.fillStyle = colors[index % colors.length];
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fill();
        
        // Chegara
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Matn
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + anglePerOption / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(option, radius / 1.5, 0);
        ctx.restore();
    });
    
    // Markaziy doira
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 20, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 3;
    ctx.stroke();
}

function spinWheel() {
    if (options.length < 2) {
        alert('Kamida 2 ta variant qo\'shing!');
        return;
    }
    
    if (isSpinning) return;
    
    isSpinning = true;
    document.getElementById('spinBtn').disabled = true;
    document.getElementById('result').textContent = '';
    
    // Ovoz
    spinSound.play().catch(() => {});
    
    // Tasodifiy aylanish
    const spins = 5 + Math.random() * 5; // 5-10 marta aylanadi
    const extraDegrees = Math.random() * 360;
    const totalRotation = spins * 360 + extraDegrees;
    const duration = 4000; // 4 soniya
    const startTime = Date.now();
    
    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (sekinlashish)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentRotation = easeOut * totalRotation * (Math.PI / 180);
        
        drawWheel(currentRotation);
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            finishSpin(currentRotation);
        }
    }
    
    animate();
}

function finishSpin(finalRotation) {
    const normalizedRotation = finalRotation % (2 * Math.PI);
    const anglePerOption = (2 * Math.PI) / options.length;
    
    // Yuqoridagi ko'rsatkich ostidagi variantni topish
    let selectedIndex = Math.floor((2 * Math.PI - normalizedRotation) / anglePerOption) % options.length;
    const selectedOption = options[selectedIndex];
    
    // Natijani ko'rsatish
    const resultDiv = document.getElementById('result');
    resultDiv.textContent = `🎉 ${selectedOption}`;
    resultDiv.classList.add('celebrating');
    
    setTimeout(() => {
        resultDiv.classList.remove('celebrating');
    }, 1500);
    
    // Tarixga qo'shish
    addToHistory(selectedOption);
    
    isSpinning = false;
    document.getElementById('spinBtn').disabled = false;
}

function addToHistory(option) {
    const now = new Date();
    const timeString = now.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
    
    history.unshift({
        option: option,
        time: timeString,
        date: now.toLocaleDateString('uz-UZ')
    });
    
    if (history.length > 10) {
        history = history.slice(0, 10);
    }
    
    saveHistory();
    updateHistoryList();
}

function updateHistoryList() {
    const list = document.getElementById('historyList');
    list.innerHTML = '';
    
    if (history.length === 0) {
        list.innerHTML = '<p style="color: #999; text-align: center;">Hali tarix yo\'q</p>';
        return;
    }
    
    history.forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <div><strong>${item.option}</strong></div>
            <div class="time">${item.date} - ${item.time}</div>
        `;
        list.appendChild(div);
    });
}

function clearHistory() {
    if (confirm('Tarixni tozalashni xohlaysizmi?')) {
        history = [];
        saveHistory();
        updateHistoryList();
    }
}

function saveHistory() {
    localStorage.setItem('decisionHistory', JSON.stringify(history));
}

function loadHistory() {
    const saved = localStorage.getItem('decisionHistory');
    if (saved) {
        history = JSON.parse(saved);
        updateHistoryList();
    }
}

function saveOptions() {
    if (options.length === 0) {
        alert('Saqlash uchun variantlar qo\'shing!');
        return;
    }
    localStorage.setItem('savedOptions', JSON.stringify(options));
    alert('✅ Variantlar saqlandi!');
}

function clearOptions() {
    if (options.length === 0) return;
    if (confirm('Barcha variantlarni o\'chirmoqchimisiz?')) {
        options = [];
        updateOptionsList();
        drawWheel();
    }
}


