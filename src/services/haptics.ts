// Navigator.vibrate() haptic feedback controller for key gameplay events

class HapticsController {
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  }

  private trigger(pattern: number | number[]) {
    if (!this.enabled || !this.isSupported()) return;
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore environments that block vibrate without gesture
    }
  }

  // Short crisp pulse on catching a Chor / collecting points by hand
  public chorHandHit() {
    this.trigger(22);
  }

  // Snappy double-pulse on knocking down a Chor with the Lathi
  public chorLathiHit() {
    this.trigger([24, 24, 34]);
  }

  // Longer double pulse on Lathi / Magnet / Slow-Mo power-up activation
  public powerUp() {
    this.trigger([65, 30, 85]);
  }

  // Distinctive multi-pulse pattern when hitting an obstacle
  public obstacleHit() {
    this.trigger([105, 40, 85, 40, 150]);
  }

  // Urgent double-tap pulse when dangerously close to high-density traffic vehicles
  public trafficWarning() {
    this.trigger([32, 24, 38]);
  }

  // Heavy crash pattern on game-ending collision
  public crash() {
    this.trigger([170, 55, 210]);
  }

  // Celebratory pulse when completing all 10 Khulna landmarks
  public mapCompleted() {
    this.trigger([55, 40, 55, 40, 130]);
  }
}

export const haptics = new HapticsController();
