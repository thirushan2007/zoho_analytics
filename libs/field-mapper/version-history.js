/* ============================================================
   libs/field-mapper/version-history.js — Undo/Redo state manager
   ============================================================
   Ported from field-mapper-component/src/js/version-history.js
   Removed ES module export, exposed as window global.
   ============================================================ */
;(function (root) {
  'use strict';

  function VersionHistory(options) {
    options = options || {};
    this.maxVersions = options.maxVersions || 50;
    this.versions = [];
    this.currentIndex = -1;
    this.isRestoring = false;
  }

  VersionHistory.prototype.pushVersion = function (state, description) {
    if (this.isRestoring) return;
    description = description || '';

    var snapshot = {
      state: JSON.parse(JSON.stringify(state)),
      description: description,
      timestamp: Date.now()
    };

    if (this.currentIndex < this.versions.length - 1) {
      this.versions = this.versions.slice(0, this.currentIndex + 1);
    }

    this.versions.push(snapshot);
    this.currentIndex++;

    if (this.versions.length > this.maxVersions) {
      this.versions.shift();
      this.currentIndex--;
    }
  };

  VersionHistory.prototype.getCurrentVersion = function () {
    if (this.currentIndex >= 0 && this.currentIndex < this.versions.length) {
      return this.versions[this.currentIndex];
    }
    return null;
  };

  VersionHistory.prototype.undo = function () {
    if (!this.canUndo()) return null;
    this.currentIndex--;
    return this.getCurrentVersion();
  };

  VersionHistory.prototype.redo = function () {
    if (!this.canRedo()) return null;
    this.currentIndex++;
    return this.getCurrentVersion();
  };

  VersionHistory.prototype.canUndo = function () {
    return this.currentIndex > 0;
  };

  VersionHistory.prototype.canRedo = function () {
    return this.currentIndex < this.versions.length - 1;
  };

  VersionHistory.prototype.getVersionCount = function () {
    return this.versions.length;
  };

  VersionHistory.prototype.clear = function () {
    this.versions = [];
    this.currentIndex = -1;
  };

  VersionHistory.prototype.setRestoring = function (value) {
    this.isRestoring = value;
  };

  VersionHistory.prototype.getAllVersions = function () {
    var self = this;
    return this.versions.map(function (v, index) {
      return {
        index: index,
        description: v.description,
        timestamp: v.timestamp,
        isCurrent: index === self.currentIndex
      };
    });
  };

  VersionHistory.prototype.hasStateChanged = function (newState) {
    var currentVersion = this.getCurrentVersion();
    if (!currentVersion) return true;
    return JSON.stringify(currentVersion.state) !== JSON.stringify(newState);
  };

  root.VersionHistory = VersionHistory;
})(window);
