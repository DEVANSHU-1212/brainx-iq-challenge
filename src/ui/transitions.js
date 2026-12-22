/**
 * Smooth mobile fade transition between Phaser scenes (warm notebook cream fade).
 * @param {Phaser.Scene} scene
 * @param {string} targetKey
 * @param {object} [data]
 */
export function goToScene(scene, targetKey, data = {}) {
  const cam = scene.cameras.main;
  if (!cam) {
    scene.scene.start(targetKey, data);
    return;
  }

  scene.input.enabled = false;
  cam.fadeOut(170, 235, 212, 184);
  cam.once('camerafadeoutcomplete', () => {
    scene.scene.start(targetKey, data);
  });
}

/**
 * Plays a gentle fade-in on scene start.
 * @param {Phaser.Scene} scene
 */
export function fadeInScene(scene) {
  if (scene.cameras && scene.cameras.main) {
    scene.cameras.main.fadeIn(190, 235, 212, 184);
  }
}
