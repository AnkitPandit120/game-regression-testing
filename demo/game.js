const options = new URLSearchParams(location.search);
const isBaseline = (options.get('build') ?? document.body.dataset.build) === 'baseline';
const testing = options.get('test') === '1';
const floor = 245;
const allowedJumps = 1;
const stepMs = 1000 / 60;

class JumpScene extends Phaser.Scene {
  create() {
    const sky = this.add.graphics();
    sky.fillStyle(0x192844).fillRect(0, 0, 760, 300);
    sky.fillStyle(0x2b4568).fillRect(0, 190, 760, 79);
    sky.fillStyle(0x79becb).fillRect(0, 264, 760, 5);
    for (let x = 40; x < 760; x += 72) sky.fillStyle(0x395275).fillRect(x, 65 + x % 95, 3, 3);
    this.player = this.add.rectangle(380, floor, 28, 36, 0xffcc76);
    this.label = this.add.text(22, 20, 'SPACE TO JUMP', { fontFamily: 'monospace', color: '#c0e8fb' });
    const handled = new WeakSet();
    this.input.keyboard.addCapture('SPACE');
    this.input.keyboard.on('keydown-SPACE', event => {
      if (event.repeat || handled.has(event)) return;
      handled.add(event);
      this.jump();
    });
    document.querySelector('#jump').addEventListener('click', () => this.jump());
    this.y = floor;
    this.velocity = 0;
    this.used = 0;
    this.accepted = 0;
    this.inputs = 0;
    this.last = 'Ready';
    this.carry = 0;
    this.display();
    if (testing) window.gameRegressionStep = ticks => {
      for (let i = 0; i < ticks; i += 1) this.tick();
      return { y: this.y, accepted: this.accepted, last: this.last };
    };
    document.body.dataset.ready = 'true';
  }

  jump() {
    this.inputs += 1;
    if (isBaseline || this.used < allowedJumps) {
      this.velocity = -8;
      this.used += 1;
      this.accepted += 1;
      this.last = 'Accepted';
    } else {
      this.last = 'Ignored in air';
    }
    this.display();
  }

  tick() {
    if (this.y < floor || this.velocity < 0) {
      this.y += this.velocity;
      this.velocity += 0.56;
      if (this.y >= floor) {
        this.y = floor;
        this.velocity = 0;
        this.used = 0;
      }
    }
    this.player.y = this.y;
  }

  update(_time, elapsed) {
    if (testing) return;
    this.carry += Math.min(elapsed, stepMs * 4);
    while (this.carry >= stepMs) {
      this.tick();
      this.carry -= stepMs;
    }
  }

  display() {
    document.body.dataset.inputs = this.inputs;
    document.querySelector('#build').textContent = isBaseline ? 'Buggy' : 'Fixed';
    document.querySelector('#accepted').textContent = this.accepted;
    document.querySelector('#last').textContent = this.last;
  }
}

new Phaser.Game({ type: Phaser.CANVAS, width: 760, height: 300, parent: 'game', scene: [JumpScene] });
