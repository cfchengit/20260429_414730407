let seaweeds = [];
let bubbles = [];
let fishes = [];
let works = [
  { week: "第一週", url: "week1/index.html" },
  { week: "第二週", url: "week2/index.html" },
  { week: "第三週", url: "week3/index.html" },
  { week: "第四週", url: "week4/index.html" },
  { week: "第五週", url: "week5/index.html" },
  { week: "第五週-2", url: "week5_2/index.html" },
  { week: "第六週", url: "week6/index.html" },
  { week: "第六週-2", url: "week6_2/index.html" }
];

let iframeContainer;
let myIframe;
let closeBtn;

function setup() {
  createCanvas(windowWidth, windowHeight);

  // 1. 根據作品數量，決定海草的生長高度 (象徵學習的成長，作品越多長得越高)
  let growthHeight = height * 0.3 + works.length * 100;
  
  // 產生多棟動態海草
  for (let i = 0; i < 15; i++) {
    seaweeds.push(new Seaweed(random(width), height, random(growthHeight * 0.8, growthHeight * 1.2)));
  }

  // 2. 產生作品氣泡 (生態聚落的展示板)
  let spacing = width / (works.length + 1);
  for (let i = 0; i < works.length; i++) {
    bubbles.push(new Bubble(spacing * (i + 1), height / 2 + random(-50, 50), works[i]));
  }

  // 3. 產生魚群 (使用 vertex 繪製)
  for (let i = 0; i < 10; i++) {
    fishes.push(new Fish(random(width), random(height)));
  }

  // 4. Iframe DOM 整合：建立彈出顯示區與按鈕
  iframeContainer = createDiv('');
  iframeContainer.position(width * 0.1, height * 0.1);
  iframeContainer.size(width * 0.8, height * 0.8);
  iframeContainer.style('display', 'none'); // 預設隱藏
  iframeContainer.style('background', 'rgba(255, 255, 255, 0.85)');
  iframeContainer.style('border-radius', '15px');
  iframeContainer.style('box-shadow', '0 8px 16px rgba(0,0,0,0.5)');
  iframeContainer.style('backdrop-filter', 'blur(5px)');
  iframeContainer.style('z-index', '10');

  closeBtn = createButton('✖ 關閉作品');
  closeBtn.parent(iframeContainer);
  closeBtn.position(15, 15);
  closeBtn.style('font-size', '16px');
  closeBtn.style('padding', '5px 10px');
  closeBtn.style('cursor', 'pointer');
  closeBtn.mousePressed(closeIframe);

  myIframe = createElement('iframe');
  myIframe.parent(iframeContainer);
  myIframe.position(15, 60);
  myIframe.size(iframeContainer.width - 30, iframeContainer.height - 75);
  myIframe.style('border', 'none');
  myIframe.style('border-radius', '8px');
}

function draw() {
  // 繪製水世界漸層背景
  setGradient(0, 0, width, height, color(10, 40, 80), color(30, 100, 150));

  // 繪製與更新海草
  for (let s of seaweeds) {
    s.update();
    s.display();
  }

  // 繪製與更新魚群
  for (let f of fishes) {
    f.update();
    f.display();
  }

  // 繪製與更新作品氣泡
  for (let b of bubbles) {
    b.update();
    b.display();
  }
}

// 點擊氣泡事件
function mousePressed() {
  if (iframeContainer.style('display') === 'block') return; // 如果展示窗已開啟則不觸發氣泡

  for (let b of bubbles) {
    if (b.isHovered(mouseX, mouseY)) {
      openIframe(b.work.url);
      break;
    }
  }
}

function openIframe(url) {
  myIframe.attribute('src', url);
  iframeContainer.style('display', 'block');
}

function closeIframe() {
  myIframe.attribute('src', '');
  iframeContainer.style('display', 'none');
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  iframeContainer.position(width * 0.1, height * 0.1);
  iframeContainer.size(width * 0.8, height * 0.8);
  myIframe.size(iframeContainer.width - 30, iframeContainer.height - 75);
}

// --- Classes (類別) ---

class Seaweed {
  constructor(x, y, maxH) {
    this.x = x;
    this.y = y;
    this.maxH = maxH;
    this.segments = floor(random(6, 12));
    this.phase = random(TWO_PI);
    this.speed = random(0.01, 0.03);
    this.c = color(random(30, 60), random(120, 200), random(50, 100), 200);
  }

  update() {
    this.phase += this.speed;
  }

  display() {
    push();
    noFill();
    stroke(this.c);
    strokeWeight(15);
    strokeJoin(ROUND);
    beginShape();
    let segH = this.maxH / this.segments;
    for (let i = 0; i <= this.segments; i++) {
      let py = this.y - i * segH;
      // 利用 sin 製造搖擺位移 (越接近頂部，搖擺幅度越大)
      let px = this.x + sin(this.phase + i * 0.4) * 30 * (i / this.segments);
      curveVertex(px, py);
      // 頭尾各需要重複一次控制點來維持圓滑曲線
      if (i === 0 || i === this.segments) curveVertex(px, py);
    }
    endShape();
    pop();
  }
}

class Bubble {
  constructor(x, y, work) {
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.r = 60;
    this.work = work;
    this.phase = random(TWO_PI);
  }

  update() {
    this.phase += 0.02;
    this.y = this.baseY + sin(this.phase) * 15; // 氣泡微微上下浮動
  }

  display() {
    push();
    let hover = this.isHovered(mouseX, mouseY);
    fill(255, 255, 255, hover ? 180 : 80);
    stroke(255, 255, 255, 220);
    strokeWeight(hover ? 4 : 2);
    ellipse(this.x, this.y, this.r * 2);

    // 氣泡反光特效
    noStroke();
    fill(255, 255, 255, 200);
    ellipse(this.x - 20, this.y - 20, 15, 15);

    fill(hover ? 0 : 255);
    textAlign(CENTER, CENTER);
    textSize(24);
    textStyle(BOLD);
    text(this.work.week, this.x, this.y);
    pop();
  }

  isHovered(px, py) {
    return dist(px, py, this.x, this.y) < this.r;
  }
}

class Fish {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = random(1, 3) * (random() > 0.5 ? 1 : -1);
    this.vy = random(-0.5, 0.5);
    this.c = color(random(200, 255), random(100, 200), random(50, 150));
    this.scale = random(0.4, 0.8);
    this.tailPhase = random(TWO_PI);
    this.yPhase = random(TWO_PI);
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    
    // X 軸游出邊界後從另一側出現 (加寬邊界距離，避免突然消失的跳針感)
    if (this.x < -150) this.x = width + 150;
    if (this.x > width + 150) this.x = -150;
    
    // Y 軸遇到上下邊界則反彈，取代原本的瞬間移動(跳針)
    if (this.y < 50) {
      this.y = 50;
      this.vy *= -1;
    } else if (this.y > height - 50) {
      this.y = height - 50;
      this.vy *= -1;
    }

    this.tailPhase += 0.15;
    this.yPhase += 0.05;
  }

  display() {
    push();
    // 加上 sin 的微幅上下游動，讓游動更自然
    let floatingY = this.y + sin(this.yPhase) * 10;
    translate(this.x, floatingY);
    scale(this.scale);
    if (this.vx > 0) scale(-1, 1); // 根據游動方向水平翻轉
    
    fill(this.c);
    noStroke();
    
    let tailWag = sin(this.tailPhase) * 10; // 尾巴擺動幅度
    
    // 使用 vertex() 勾勒出魚的形狀
    beginShape();
    vertex(0, 0);         // 魚吻
    vertex(20, -15);      // 背部
    vertex(40, -5);       // 尾根上緣
    vertex(55, -20 + tailWag); // 尾鰭上角 (加上動態擺動)
    vertex(45, 0);        // 尾鰭凹陷處(中間)
    vertex(55, 20 + tailWag);  // 尾鰭下角 (加上動態擺動)
    vertex(40, 5);        // 尾根下緣
    vertex(20, 15);       // 腹部
    endShape(CLOSE);

    // 繪製魚眼
    fill(255);
    ellipse(10, -3, 8, 8);
    fill(0);
    ellipse(10, -3, 4, 4);

    // 畫一個魚體側邊的小魚鰭
    fill(this.c.levels[0] - 30, this.c.levels[1] - 30, this.c.levels[2] - 30);
    beginShape();
    vertex(20, 0);
    vertex(30, 5);
    vertex(25, 10);
    endShape(CLOSE);

    pop();
  }
}

// 漸層背景輔助函數
function setGradient(x, y, w, h, c1, c2) {
  noFill();
  for (let i = y; i <= y + h; i++) {
    let inter = map(i, y, y + h, 0, 1);
    let c = lerpColor(c1, c2, inter);
    stroke(c);
    line(x, i, x + w, i);
  }
}
