"use strict";

const pages = [...document.querySelectorAll(".page")];
const audio = document.getElementById("birthdayMusic");
const musicToggle = document.getElementById("musicToggle");
const musicStatus = document.getElementById("musicStatus");

let gameTimer = null;
let flowersCollected = 0;
let countdownTimer = null;
let poemTimer = null;
let poemSkipped = false;
let photoIndex = 0;

function showPage(index) {
  pages.forEach((page) => page.classList.remove("active"));
  const page = pages[index];
  if (!page) return;
  if (poemAdvanceTimer) {
    clearTimeout(poemAdvanceTimer);
    poemAdvanceTimer = null;
  }
  page.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  releaseHearts();
  if (page.id === "game") startGame();
  if (page.id === "birthday") playMusic();
  if (page.id === "countdown") startCountdown();
  if (page.id === "poem") animatePoem();
  if (page.id !== "game") stopGame();
}

function showPageById(id) {
  const index = pages.findIndex((page) => page.id === id);
  if (index >= 0) showPage(index);
}

function releaseHearts() {
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      const heart = document.createElement("span");
      heart.className = "heart-pop";
      heart.textContent = "♡";
      heart.style.left = `${20 + Math.random() * 60}%`;
      heart.style.top = `${65 + Math.random() * 20}%`;
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1100);
    }, i * 90);
  }
}

// Ambient petals and sparkles
function createAmbientDecor() {
  const sparkleRoot = document.getElementById("sparkles");
  for (let i = 0; i < 24; i++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.textContent = "✦";
    spark.style.left = `${Math.random() * 100}%`;
    spark.style.top = `${Math.random() * 100}%`;
    spark.style.animationDelay = `${Math.random() * 3}s`;
    spark.style.fontSize = `${8 + Math.random() * 12}px`;
    sparkleRoot.appendChild(spark);
  }
  setInterval(() => {
    if (!document.hidden) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.top = "-25px";
      petal.style.animationDuration = `${8 + Math.random() * 7}s`;
      petal.style.transform = `rotate(${Math.random() * 180}deg)`;
      document.body.appendChild(petal);
      setTimeout(() => petal.remove(), 16000);
    }
  }, 1100);
}

// Invitation
document.getElementById("openGame").addEventListener("click", () => {
  const stage = document.getElementById("envelopeStage");
  stage.classList.add("opening");
  setTimeout(() => showPageById("game"), 900);
});

// Flower-catching game
function startGame() {
  if (gameTimer) return;
  flowersCollected = 0;
  document.getElementById("gameCounter").textContent = "Flowers collected: 0 / 10 ♡";
  const field = document.getElementById("gameField");
  const basket = document.getElementById("basket");

  function moveBasket(clientX) {
    const rect = field.getBoundingClientRect();
    const x = Math.max(55, Math.min(rect.width - 55, clientX - rect.left));
    basket.style.left = `${x}px`;
  }

  field.onmousemove = (event) => moveBasket(event.clientX);
  field.ontouchmove = (event) => {
    if (event.cancelable) event.preventDefault();
    moveBasket(event.touches[0].clientX);
  };
  field.ontouchstart = (event) => moveBasket(event.touches[0].clientX);
  window.onkeydown = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const rect = field.getBoundingClientRect();
    const current = parseFloat(basket.style.left || `${rect.width / 2}px`);
    basket.style.left = `${Math.max(55, Math.min(rect.width - 55, current + (event.key === "ArrowLeft" ? -28 : 28)))}px`;
  };

  gameTimer = setInterval(() => {
    if (!document.getElementById("game").classList.contains("active")) return;
    const flower = document.createElement("span");
    flower.className = "falling-flower";
    flower.textContent = ["✿", "❀", "🌸", "✽"][Math.floor(Math.random() * 4)];
    const fieldWidth = field.clientWidth;
    flower.style.left = `${30 + Math.random() * (fieldWidth - 60)}px`;
    field.appendChild(flower);

    let y = -45;
    const fallSpeed = 2.2 + Math.random() * 1.8;
    const fall = setInterval(() => {
      y += fallSpeed;
      flower.style.transform = `translateY(${y}px) rotate(${y * 2}deg)`;
      const basketRect = basket.getBoundingClientRect();
      const flowerRect = flower.getBoundingClientRect();
      const caught =
        flowerRect.bottom >= basketRect.top &&
        flowerRect.left < basketRect.right &&
        flowerRect.right > basketRect.left &&
        flowerRect.top < basketRect.bottom;

      if (caught) {
        clearInterval(fall);
        const pop = document.createElement("span");
        pop.className = "catch-pop";
        pop.textContent = "♡";
        pop.style.left = `${flowerRect.left - field.getBoundingClientRect().left}px`;
        pop.style.top = `${flowerRect.top - field.getBoundingClientRect().top}px`;
        field.appendChild(pop);
        setTimeout(() => pop.remove(), 700);
        flower.remove();
        flowersCollected++;
        document.getElementById("gameCounter").textContent = `Flowers collected: ${flowersCollected} / 10 ♡`;
        if (flowersCollected >= 10) {
          stopGame();
          setTimeout(() => showPageById("unlock"), 850);
        }
      } else if (y > field.clientHeight) {
        clearInterval(fall);
        flower.remove();
      }
    }, 16);
  }, 650);
}

function stopGame() {
  if (gameTimer) clearInterval(gameTimer);
  gameTimer = null;
  document.querySelectorAll(".falling-flower").forEach((flower) => flower.remove());
}

document.getElementById("openSurprise").addEventListener("click", () => showPageById("birthday"));

// Music
async function playMusic() {
  try {
    await audio.play();
    musicToggle.textContent = "Ⅱ";
    musicToggle.setAttribute("aria-label", "Pause music");
    musicStatus.textContent = "Playing";
  } catch (error) {
    musicToggle.textContent = "▶";
    musicToggle.setAttribute("aria-label", "Play music");
    musicStatus.textContent = error.name === "NotAllowedError" ? "Tap to play" : "Song unavailable";
  }
}

async function toggleMusic() {
  if (audio.paused) {
    await playMusic();
    return;
  }
  audio.pause();
  musicToggle.textContent = "▶";
  musicToggle.setAttribute("aria-label", "Play music");
  musicStatus.textContent = "Paused";
}
musicToggle.addEventListener("click", toggleMusic);

document.getElementById("toBouquet").addEventListener("click", () => showPageById("bouquet"));
document.getElementById("toGallery").addEventListener("click", () => showPageById("gallery"));

// Slideshow
const photos = [
  ["0a0f0d08-e31e-4a6f-b09c-46b7969d756a.jpg", "assets/0a0f0d08-e31e-4a6f-b09c-46b7969d756a.jpg", "assets/miel-1.jpg", "miel-1.jpg"],
  ["585cf63a-2280-4436-845e-d26567ec73d7.jpg", "assets/585cf63a-2280-4436-845e-d26567ec73d7.jpg", "assets/miel-2.jpg", "miel-2.jpg"],
  ["6b253086-0890-4f9b-8335-9a87fa3759c0.jpg", "assets/6b253086-0890-4f9b-8335-9a87fa3759c0.jpg", "assets/miel-3.jpg", "miel-3.jpg"],
  ["78ef5025-94fe-47ca-bbf9-aad4db13da77.jpg", "assets/78ef5025-94fe-47ca-bbf9-aad4db13da77.jpg", "assets/miel-4.jpg", "miel-4.jpg"],
  ["8e4b5704-64b9-4424-a6f0-636e36981b72.jpg", "assets/8e4b5704-64b9-4424-a6f0-636e36981b72.jpg", "assets/miel-5.jpg", "miel-5.jpg"],
  ["e6745dca-4cf0-4cc5-9e4f-7cfa1f0a6f13.jpg", "assets/e6745dca-4cf0-4cc5-9e4f-7cfa1f0a6f13.jpg", "assets/miel-6.jpg", "miel-6.jpg"]
];

const galleryImage = document.getElementById("galleryImage");

function loadPhoto(index, candidateIndex = 0) {
  const candidates = photos[index];
  if (candidateIndex >= candidates.length) {
    galleryImage.classList.add("photo-missing");
    galleryImage.alt = `Photo ${index + 1} could not be found. Check the image filename and location.`;
    return;
  }
  galleryImage.classList.remove("photo-missing");
  galleryImage.alt = `A photograph of Miel, photo ${index + 1}`;
  galleryImage.onerror = () => loadPhoto(index, candidateIndex + 1);
  galleryImage.src = new URL(candidates[candidateIndex], document.baseURI).href;
}

loadPhoto(photoIndex);

function setPhoto(nextIndex) {
  photoIndex = (nextIndex + photos.length) % photos.length;
  const polaroid = document.getElementById("polaroid");
  polaroid.classList.add("fade-out");
  setTimeout(() => {
    loadPhoto(photoIndex);
    document.getElementById("photoCounter").textContent = `${photoIndex + 1} / ${photos.length}`;
    polaroid.classList.remove("fade-out");
  }, 260);
}
document.getElementById("previousPhoto").addEventListener("click", () => setPhoto(photoIndex - 1));
document.getElementById("nextPhoto").addEventListener("click", () => setPhoto(photoIndex + 1));

let galleryTouchStart = null;
document.getElementById("polaroid").addEventListener("touchstart", (event) => {
  galleryTouchStart = event.changedTouches[0].clientX;
}, { passive:true });
document.getElementById("polaroid").addEventListener("touchend", (event) => {
  if (galleryTouchStart === null) return;
  const distance = event.changedTouches[0].clientX - galleryTouchStart;
  if (Math.abs(distance) > 45) setPhoto(photoIndex + (distance < 0 ? 1 : -1));
  galleryTouchStart = null;
}, { passive:true });

document.getElementById("toCountdown").addEventListener("click", () => showPageById("countdown"));

// Countdown
function startCountdown() {
  if (countdownTimer) return;
  const number = document.getElementById("countdownNumber");
  const flower = document.getElementById("countdownFlower");
  let value = 3;
  number.textContent = value;
  countdownTimer = setInterval(() => {
    value--;
    if (value > 0) {
      number.textContent = value;
      flower.classList.remove("pop");
      void flower.offsetWidth;
      flower.classList.add("pop");
    } else {
      clearInterval(countdownTimer);
      countdownTimer = null;
      setTimeout(() => showPageById("candles"), 500);
    }
  }, 1100);
  flower.classList.add("pop");
}

// Candles
document.getElementById("blowCandles").addEventListener("click", () => {
  const button = document.getElementById("blowCandles");
  button.disabled = true;
  const candles = [...document.querySelectorAll(".candle")];
  candles.forEach((candle, index) => {
    setTimeout(() => candle.classList.add("out"), index * 180);
  });
  setTimeout(() => {
    for (let i = 0; i < 18; i++) releaseHearts();
    showPageById("poem");
    button.disabled = false;
  }, candles.length * 180 + 750);
});

// Poem
function animatePoem() {
  if (poemTimer) clearTimeout(poemTimer);
  const lines = [...document.querySelectorAll(".poem-lines p")];
  if (poemSkipped) {
    lines.forEach((line) => line.classList.add("visible"));
    return;
  }
  lines.forEach((line) => line.classList.remove("visible"));
  lines.forEach((line, index) => {
    poemTimer = setTimeout(() => line.classList.add("visible"), 350 + index * 850);
  });
}
document.getElementById("skipPoem").addEventListener("click", () => {
  poemSkipped = true;
  if (poemTimer) clearTimeout(poemTimer);
  document.querySelectorAll(".poem-lines p").forEach((line) => line.classList.add("visible"));
});
document.getElementById("toFinal").addEventListener("click", () => showPageById("final"));

// Allow the poem section to advance to the final wish after reading.
document.getElementById("poem").addEventListener("dblclick", () => showPageById("final"));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.getElementById("poem").classList.contains("active")) {
    showPageById("final");
  }
});

let poemAdvanceTimer = null;

// Give visitors enough time to read the poem, while still providing a clear button.
const poemPage = document.getElementById("poem");
if (poemPage) {
  const schedulePoemAdvance = () => {
    if (poemAdvanceTimer) clearTimeout(poemAdvanceTimer);
    poemAdvanceTimer = setTimeout(() => {
      if (poemPage.classList.contains("active")) showPageById("final");
    }, 18000);
  };
  poemPage.addEventListener("pointerdown", () => {
    if (poemAdvanceTimer) clearTimeout(poemAdvanceTimer);
  });
  const originalAnimatePoem = animatePoem;
  animatePoem = function () {
    originalAnimatePoem();
    schedulePoemAdvance();
  };
}

// Replay and visit again
document.getElementById("replaySurprise").addEventListener("click", resetExperience);
document.getElementById("visitAgain").addEventListener("click", () => showPageById("invitation"));

function resetExperience() {
  stopGame();
  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = null;
  if (poemTimer) clearTimeout(poemTimer);
  if (poemAdvanceTimer) clearTimeout(poemAdvanceTimer);
  poemAdvanceTimer = null;
  audio.pause();
  audio.currentTime = 0;
  musicToggle.textContent = "▶";
  musicToggle.setAttribute("aria-label", "Play music");
  musicStatus.textContent = "Starts automatically";
  poemSkipped = false;
  flowersCollected = 0;
  photoIndex = 0;
  loadPhoto(photoIndex);
  document.getElementById("photoCounter").textContent = "1 / 6";
  document.querySelectorAll(".candle").forEach((candle) => candle.classList.remove("out"));
  document.querySelectorAll(".poem-lines p").forEach((line) => line.classList.remove("visible"));
  document.getElementById("countdownNumber").textContent = "3";
  document.getElementById("envelopeStage").classList.remove("opening");
  document.getElementById("poem").dataset.completed = "";
  showPageById("invitation");
}

createAmbientDecor();
