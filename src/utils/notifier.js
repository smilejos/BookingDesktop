const { Notification } = require('electron');

class Notifier {
  static show(title, body) {
    if (Notification.isSupported()) {
      new Notification({ title, body }).show();
    }
  }

  static showSuccess(message) {
    this.show('✅ Success', message);
  }

  static showError(message) {
    this.show('❌ Error', message);
  }

  static showInfo(message) {
    this.show('ℹ️ Info', message);
  }
}

module.exports = Notifier;


