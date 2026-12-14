"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/background/flowImageUpscaleUi.ts
  var flowImageUpscaleUi_exports = {};
  __export(flowImageUpscaleUi_exports, {
    confirmGeneratedImageRightsDialog: () => confirmGeneratedImageRightsDialog,
    decodeImageFile: () => decodeImageFile,
    imageMenuAction: () => imageMenuAction,
    imageResolutionState: () => imageResolutionState,
    sameEditorUrl: () => sameEditorUrl,
    selectImageUpscaleFromEditor: () => selectImageUpscaleFromEditor,
    selectNewFileInput: () => selectNewFileInput,
    selectUpscaleDownload: () => selectUpscaleDownload,
    uploadedImageIdentity: () => uploadedImageIdentity,
    verifyUpscaleRaster: () => verifyUpscaleRaster
  });
  function imageMenuAction(action) {
    const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
    const matches = [...document.querySelectorAll('button,[role="menuitem"]')].filter((el) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height || el.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"]') || el.matches(":disabled")) return false;
      for (let parent = el; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
      }
      const label = normalize(el.getAttribute("aria-label") || "");
      const text = normalize(el.innerText || el.textContent || "");
      const icons = [...el.querySelectorAll("i,mat-icon,.google-symbols,.material-icons,.material-symbols-outlined")].map((icon) => icon.textContent?.trim());
      if (action === "more") return /^(tuy chon khac|more|more options)$/.test(label) || Boolean(el.closest("flow-editor-header")) && icons.includes("more_vert");
      if (action === "download") {
        const shortDownloadMenu = el.getAttribute("aria-haspopup") === "menu" && (label === "tai xuong" || icons.includes("download") && /^(download\s*)?tai xuong$/.test(text));
        const editorSubmenu = el.getAttribute("role") === "menuitem" && el.getAttribute("aria-haspopup") === "menu" && /^(download\s+)?download media$/.test(text);
        return shortDownloadMenu || editorSubmenu || label === "download media" && el.getAttribute("aria-haspopup") === "menu" && Boolean(el.closest("flow-editor-header")) || /^(download|tai noi dung nghe nhin xuong)$/.test(label) || icons.includes("download") && /^(download\s*)?(tai noi dung nghe nhin xuong|download media)$/.test(text);
      }
      return text === `${action.toLowerCase()} da tang do phan giai` || text === `${action.toLowerCase()} upscaled`;
    });
    const scoped = matches.filter((el) => el.closest("flow-editor-header,flow-more-options-menu"));
    const candidates = scoped.length ? scoped : matches;
    if (candidates.length !== 1) return false;
    if (action === "download" && candidates[0].getAttribute("aria-expanded") === "true") {
      return true;
    }
    candidates[0].click();
    return true;
  }
  function imageResolutionState(resolution) {
    const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
    const matches = [...document.querySelectorAll('button,[role="menuitem"]')].filter((element2) => {
      const box = element2.getBoundingClientRect();
      if (!box.width || !box.height) return false;
      if (element2.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
      const text = normalize(element2.innerText || element2.textContent || "");
      return text === resolution.toLowerCase() + " upscaled" || text === resolution.toLowerCase() + " da tang do phan giai";
    });
    if (!matches.length) return "missing";
    if (matches.length !== 1) return "ambiguous";
    const element = matches[0];
    if (element.matches(':disabled,[aria-disabled="true"]') || element.closest('[aria-disabled="true"]')) return "disabled";
    return "available";
  }
  async function selectImageUpscaleFromEditor(resolution, expectedEditorPath, waitMs2 = 8e3) {
    const expectedPath = expectedEditorPath.replace(/\/$/, "");
    const isSamePath = () => location.pathname.replace(/\/$/, "") === expectedPath;
    if (!isSamePath()) {
      return { status: "editor-changed" };
    }
    const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
    const isVisible = (el) => {
      const r = el.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      if (el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
      for (let parent = el; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
      }
      return true;
    };
    const isDisabled = (el) => el.matches(':disabled,[aria-disabled="true"]') || Boolean(el.closest('[aria-disabled="true"]'));
    const getIcons = (el) => [...el.querySelectorAll("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")].map((icon) => (icon.textContent || "").trim());
    const headerButtons = [...document.querySelectorAll("flow-editor-header button")].filter((b) => isVisible(b) && !isDisabled(b));
    const isDirectHeaderDownload = (b) => {
      const aria = normalize(b.getAttribute("aria-label") || "");
      if (/(?:project|du an|tat ca|all)/.test(aria)) return false;
      const hasMenu = b.getAttribute("aria-haspopup") === "menu";
      const icons = getIcons(b);
      if (aria === "download media" || aria === "tai noi dung nghe nhin xuong") {
        return hasMenu || icons.includes("download");
      }
      if ((aria === "tai xuong" || aria === "download") && hasMenu) return true;
      return hasMenu && icons.includes("download");
    };
    const isHeaderOverflow = (b) => {
      const aria = normalize(b.getAttribute("aria-label") || "");
      const icons = getIcons(b);
      return icons.includes("more_vert") || aria === "tuy chon khac" || aria === "more" || aria === "more options";
    };
    const directHeaders = headerButtons.filter(isDirectHeaderDownload);
    if (directHeaders.length > 1) return { status: "ambiguous" };
    const header = directHeaders[0] ?? null;
    let overflow = null;
    if (!header) {
      const overflows = headerButtons.filter(isHeaderOverflow);
      if (overflows.length > 1) return { status: "ambiguous" };
      overflow = overflows[0] ?? null;
    }
    if (!header && !overflow) return { status: "header-missing" };
    const wanted = resolution.toLowerCase() + " upscaled";
    const wantedCompact = resolution.toLowerCase() + "upscaled";
    const localized = resolution.toLowerCase() + " da tang do phan giai";
    const localizedCompact = resolution.toLowerCase() + "da tang do phan giai";
    const findResolutionItems = () => [...document.querySelectorAll('[role="menuitem"]')].filter((el) => {
      if (!isVisible(el)) return false;
      const text = normalize(el.innerText || el.textContent || "");
      return text === wanted || text === wantedCompact || text === localized || text === localizedCompact;
    });
    const findDownloadSubmenuItems = () => [...document.querySelectorAll('[role="menuitem"], mat-menu-item')].filter((el) => {
      if (!isVisible(el) || isDisabled(el)) return false;
      const aria = normalize(el.getAttribute("aria-label") || "");
      const text = normalize(el.innerText || el.textContent || "");
      const icons = getIcons(el);
      if (/(?:project|du an|tat ca|all)/.test(text) || /(?:project|du an|tat ca|all)/.test(aria)) return false;
      const hasSubmenu = el.getAttribute("aria-haspopup") === "menu";
      if (/^(?:download\s*)?(?:download media|tai noi dung nghe nhin xuong)$/.test(text)) {
        return hasSubmenu || icons.includes("download");
      }
      if (/^(?:download media|tai noi dung nghe nhin xuong)$/.test(aria)) {
        return hasSubmenu || icons.includes("download");
      }
      return hasSubmenu && icons.includes("download") && /^(?:download\s*)?(?:download|tai xuong)$/.test(text);
    });
    let submenuTriggered = false;
    if (header) {
      if (header.getAttribute("aria-expanded") !== "true") header.click();
    } else if (overflow) {
      const alreadyHasResolution = findResolutionItems().length > 0;
      const alreadyHasSubmenu = findDownloadSubmenuItems().length > 0;
      if (!alreadyHasResolution && !alreadyHasSubmenu && overflow.getAttribute("aria-expanded") !== "true") {
        overflow.click();
      }
    }
    const expires = Date.now() + waitMs2;
    while (Date.now() <= expires) {
      if (!isSamePath()) {
        return { status: "editor-changed" };
      }
      const found = findResolutionItems();
      if (found.length > 1) return { status: "ambiguous" };
      if (found.length === 1) {
        const item = found[0];
        if (isDisabled(item)) {
          return { status: "disabled" };
        }
        item.click();
        return { status: "clicked" };
      }
      if (!header && overflow && !submenuTriggered) {
        const submenus = findDownloadSubmenuItems();
        if (submenus.length > 1) return { status: "ambiguous" };
        if (submenus.length === 1) {
          submenuTriggered = true;
          const submenu = submenus[0];
          if (submenu.getAttribute("aria-expanded") !== "true") {
            submenu.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
            submenu.click();
          }
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return { status: "missing" };
  }
  function sameEditorUrl(actual, expected) {
    try {
      const current = new URL(actual);
      const target = new URL(expected);
      return current.origin === target.origin && current.pathname.replace(/\/$/, "") === target.pathname.replace(/\/$/, "");
    } catch {
      return false;
    }
  }
  function selectUpscaleDownload(_items, _before, _since, _editor, _resolution) {
    throw new Error("Image upscale is blocked: exact action/download correlation is unavailable.");
  }
  function verifyUpscaleRaster(source, result, resolution) {
    const sourceLongEdge = Math.max(source.width, source.height);
    const resultLongEdge = Math.max(result.width, result.height);
    const minLongEdge = resolution === "4K" ? 3600 : 1920;
    const minScale = resolution === "4K" ? 2.4 : 1.35;
    const aspectDelta = source.height > 0 && result.height > 0 ? Math.abs(source.width / source.height - result.width / result.height) : Infinity;
    if (!(source.width > 0 && source.height > 0 && result.width > source.width && result.height > source.height) || resultLongEdge < minLongEdge || resultLongEdge < sourceLongEdge * minScale || aspectDelta > 0.03 || source.pixels.length !== 768 || result.pixels.length !== 768) {
      throw new Error(`Upscale image dimensions were not verified (${source.width}x${source.height} -> ${result.width}x${result.height} for ${resolution}).`);
    }
    let error = 0;
    for (let i = 0; i < 768; i += 1) {
      if (!Number.isFinite(source.pixels[i]) || !Number.isFinite(result.pixels[i])) throw new Error("Invalid decoded image pixels.");
      error += Math.abs(source.pixels[i] - result.pixels[i]);
    }
    const meanDelta = error / 768;
    const maxMeanDelta = resolution === "4K" ? 45 : 32;
    if (meanDelta > maxMeanDelta) {
      throw new Error(`Downloaded image content did not match the source image (delta=${meanDelta.toFixed(1)}).`);
    }
  }
  async function decodeImageFile(file) {
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = new OffscreenCanvas(16, 16);
      const context2 = canvas.getContext("2d");
      if (!context2) throw new Error("Image decoder unavailable.");
      context2.drawImage(bitmap, 0, 0, 16, 16);
      const rgba = context2.getImageData(0, 0, 16, 16).data;
      const pixels = Array.from(rgba).filter((_, index) => index % 4 !== 3);
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);
      return { width: bitmap.width, height: bitmap.height, pixels, base64: btoa(binary), mimeType: file.type };
    } finally {
      bitmap.close();
    }
  }
  function uploadedImageIdentity(fileName, oldIds) {
    const old = new Set(oldIds);
    const uploadTokenMatch = /^flowgraph-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.exec(fileName);
    const uploadToken = uploadTokenMatch ? uploadTokenMatch[0].toLowerCase() : "";
    const matchesLabel = (value) => {
      if (!value) return false;
      if (value === fileName) return true;
      return Boolean(uploadToken && value.toLowerCase().includes(uploadToken));
    };
    const images = [...document.querySelectorAll('img[src*="/image/"], img[data-media-id], flow-image-tile img')].filter((img) => {
      if (img.alt === fileName || matchesLabel(img.alt) || matchesLabel(img.closest('button,[role="button"],a')?.getAttribute("aria-label"))) return true;
      const tile = img.closest("flow-image-tile, div");
      if (!tile) return false;
      if (tile.querySelector(`button[aria-label=${JSON.stringify(fileName)}]`)) return true;
      if (!uploadToken) return false;
      return [...tile.querySelectorAll('button,[role="button"],a,[aria-label]')].some((el) => matchesLabel(el.getAttribute("aria-label")));
    });
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const ids = new Set(images.map((img) => {
      try {
        const url = new URL(img.currentSrc || img.src);
        return url.protocol === "https:" && url.hostname === "flow-content.google" ? url.pathname.match(/^\/image\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i)?.[1] : void 0;
      } catch {
        return void 0;
      }
    }).filter((id2) => Boolean(id2)));
    if (ids.size === 0) {
      for (const img of images) {
        const attrId = img.getAttribute("data-media-id") || img.closest("[data-media-id]")?.getAttribute("data-media-id") || "";
        if (uuidRe.test(attrId)) {
          ids.add(attrId);
          continue;
        }
        const tile = img.closest("flow-image-tile, div");
        const href = tile?.querySelector('a[href*="/edit/"]')?.getAttribute("href") || "";
        const editMatch = /\/edit\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i.exec(href);
        if (editMatch?.[1]) {
          ids.add(editMatch[1]);
        }
      }
    }
    if (ids.size !== 1) return "";
    const id = [...ids][0];
    return old.has(id) ? "" : id;
  }
  function selectNewFileInput(inputs, before) {
    const candidates = inputs.filter((input) => input.type === "file" && !before.includes(input) && !input.disabled);
    return candidates.length === 1 ? candidates[0] : void 0;
  }
  function confirmGeneratedImageRightsDialog() {
    const isHiddenByStyle = (el) => {
      for (let parent = el; parent; parent = parent.parentElement) {
        if (parent.matches('[hidden],[inert],[aria-hidden="true"]')) return true;
        const style = getComputedStyle(parent);
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return true;
      }
      return false;
    };
    const visible = [...document.querySelectorAll('[role="dialog"], mat-dialog-container')].filter((el) => {
      if (el.parentElement?.closest('[role="dialog"], mat-dialog-container')) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || isHiddenByStyle(el)) return false;
      const raw = (el.textContent || "").normalize("NFC");
      const isAccountPopover = /Chuyển đổi tài khoản|Switch account|Đăng xuất khỏi mọi tài khoản|Sign out of all accounts|Quản lý Tài khoản Google|Manage your Google Account/i.test(raw) && !/rights to (?:use )?this image|quyền sử dụng hình ảnh này/i.test(raw);
      return !isAccountPopover;
    });
    const rights = visible.filter(
      (el) => /rights to (?:use )?this image|quyền sử dụng hình ảnh này/i.test((el.textContent || "").normalize("NFC"))
    );
    if (!rights.length) return "absent";
    if (rights.length !== 1 || visible.length !== 1) return "ambiguous";
    const dialog = rights[0];
    const heading = (dialog.querySelector('[role="heading"],h1,h2,h3,.mdc-dialog__title,[mat-dialog-title]')?.textContent || "").normalize("NFC").trim();
    if (!/^(?:rights to (?:use )?this image|quyền sử dụng hình ảnh này)$/i.test(heading)) {
      const text = (dialog.textContent || "").normalize("NFC").trim();
      if (!/^(?:rights to (?:use )?this image|quyền sử dụng hình ảnh này)(?=$|[\s.,:;!?—–-])/i.test(text)) return "ambiguous";
    }
    const cleanLabel = (b) => {
      const clone = b.cloneNode(true);
      clone.querySelectorAll("i,mat-icon,.material-icons,.material-symbols-outlined,.google-symbols").forEach((n) => n.remove());
      return (clone.textContent || "").normalize("NFC").replace(/^(?:check|done|clear|close)\s+(?=\S)/i, "").trim();
    };
    const buttons = [...dialog.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0 && !b.disabled && b.getAttribute("aria-disabled") !== "true").filter((b) => {
      const aria = (b.getAttribute("aria-label") || "").normalize("NFC").trim();
      const raw = (b.textContent || "").trim();
      return !(/^(?:close|đóng)$/i.test(aria) || /^close$/i.test(raw));
    });
    const accept = buttons.filter((b) => /^(?:i agree|tôi đồng ý)$/i.test(cleanLabel(b)));
    const cancel = buttons.filter((b) => /^(?:cancel|hủy|huỷ)$/i.test(cleanLabel(b)));
    if (accept.length !== 1 || cancel.length !== 1 || buttons.length !== 2) return "ambiguous";
    accept[0].click();
    return "confirmed";
  }
  var init_flowImageUpscaleUi = __esm({
    "src/background/flowImageUpscaleUi.ts"() {
      "use strict";
    }
  });

  // src/background/FlowUiLease.ts
  var FlowUiMutex = class {
    tail = Promise.resolve();
    async acquire(check = () => {
    }) {
      let release;
      const next = new Promise((resolve) => {
        release = resolve;
      });
      const previous = this.tail;
      this.tail = previous.then(() => next, () => next);
      try {
        check();
        while (true) {
          let done = false;
          await Promise.race([
            previous.then(() => {
              done = true;
            }),
            new Promise((resolve) => setTimeout(resolve, 150))
          ]);
          check();
          if (done) break;
        }
      } catch (error) {
        release();
        throw error;
      }
      let released = false;
      return () => {
        if (!released) {
          released = true;
          release();
        }
      };
    }
  };
  var FlowUiLease = class {
    constructor(mutex, check) {
      this.mutex = mutex;
      this.check = check;
    }
    release;
    async acquire() {
      if (!this.release) this.release = await this.mutex.acquire(this.check);
      this.check();
    }
    yield() {
      this.release?.();
      this.release = void 0;
    }
  };
  var GenerationAdmissionGate = class {
    exclusiveActive = false;
    pipelinedCount = 0;
    waiters = [];
    isBusy() {
      return this.exclusiveActive || this.pipelinedCount > 0 || this.waiters.length > 0;
    }
    normalizeLimit(maxPipelined) {
      return Number.isFinite(maxPipelined) && maxPipelined >= 1 ? Math.floor(maxPipelined) : 1;
    }
    canGrantHead() {
      const head = this.waiters[0];
      if (!head || this.exclusiveActive) return false;
      if (head.mode === "exclusive") return this.pipelinedCount === 0;
      return this.pipelinedCount < head.maxPipelined;
    }
    drainQueue() {
      while (this.waiters.length > 0 && this.canGrantHead()) {
        const next = this.waiters.shift();
        if (next.mode === "exclusive") {
          this.exclusiveActive = true;
        } else {
          this.pipelinedCount += 1;
        }
        next.granted = true;
        next.wake();
      }
    }
    async acquireExclusive(check = () => {
    }) {
      check();
      if (this.waiters.length === 0 && !this.exclusiveActive && this.pipelinedCount === 0) {
        this.exclusiveActive = true;
      } else {
        let wake;
        const woken = new Promise((resolve) => {
          wake = resolve;
        });
        const waiter = { mode: "exclusive", maxPipelined: 1, granted: false, wake };
        this.waiters.push(waiter);
        try {
          while (!waiter.granted) {
            await Promise.race([
              woken,
              new Promise((resolve) => setTimeout(resolve, 100))
            ]);
            check();
          }
        } catch (error) {
          if (waiter.granted) {
            this.exclusiveActive = false;
          } else {
            const idx = this.waiters.indexOf(waiter);
            if (idx >= 0) this.waiters.splice(idx, 1);
          }
          this.drainQueue();
          throw error;
        }
      }
      let released = false;
      return () => {
        if (!released) {
          released = true;
          this.exclusiveActive = false;
          this.drainQueue();
        }
      };
    }
    async acquirePipelined(maxPipelined = 2, check = () => {
    }) {
      check();
      const limit = this.normalizeLimit(maxPipelined);
      if (this.waiters.length === 0 && !this.exclusiveActive && this.pipelinedCount < limit) {
        this.pipelinedCount += 1;
      } else {
        let wake;
        const woken = new Promise((resolve) => {
          wake = resolve;
        });
        const waiter = { mode: "pipelined", maxPipelined: limit, granted: false, wake };
        this.waiters.push(waiter);
        try {
          while (!waiter.granted) {
            await Promise.race([
              woken,
              new Promise((resolve) => setTimeout(resolve, 100))
            ]);
            check();
          }
        } catch (error) {
          if (waiter.granted) {
            this.pipelinedCount = Math.max(0, this.pipelinedCount - 1);
          } else {
            const idx = this.waiters.indexOf(waiter);
            if (idx >= 0) this.waiters.splice(idx, 1);
          }
          this.drainQueue();
          throw error;
        }
      }
      let released = false;
      return () => {
        if (!released) {
          released = true;
          this.pipelinedCount = Math.max(0, this.pipelinedCount - 1);
          this.drainQueue();
        }
      };
    }
  };

  // src/background/flowOnboardingDismiss.ts
  function inspectAndDismissOnboardingInMainFrame(options) {
    const unlockChangelog = Boolean(options?.unlockChangelog);
    const fallbackClose = Boolean(options?.fallbackClose);
    const normalize = (raw) => (raw ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
    const isVisible = (el) => {
      const htmlEl = el;
      const rect = htmlEl.getBoundingClientRect();
      const style = window.getComputedStyle(htmlEl);
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    };
    const isDisabledBtn = (btn) => Boolean(btn.disabled) || btn.getAttribute("aria-disabled") === "true" || btn.classList.contains("mat-mdc-button-disabled");
    const isExternalChangelogOrSecondary = (label) => /nhật ký thay đổi|changelog|see all|view all|xem tất cả|learn more|tìm hiểu thêm|tính năng mới|what['’]?s new/i.test(
      label
    );
    const candidates = Array.from(
      document.querySelectorAll(
        'dialog[open], [role="dialog"], [aria-modal="true"], .mdc-dialog--open, mat-dialog-container'
      )
    ).filter((el) => {
      if (!isVisible(el)) return false;
      const parentDialog = el.parentElement?.closest(
        'dialog[open], [role="dialog"], [aria-modal="true"], .mdc-dialog--open, mat-dialog-container'
      );
      return !parentDialog;
    });
    const blocklistRe = /(?:rights to this image|rights to use this image|quyền sử dụng hình ảnh này|delete project|xóa dự án|xoá dự án|permanently delete|xóa vĩnh viễn)/i;
    const iframeMatchRe = /\/flow\/changelogs\/|gstatic\.com\/aitestkitchen\/website\/flow\/|nhật ký thay đổi|changelog|what['’]?s new|tính năng mới/i;
    const headingMatchRe = /(?:tính năng mới|nhật ký thay đổi|what['’]?s new|new in flow|welcome to flow|chào mừng|faster.*flow agent)/i;
    const triggerBtnRe = /^(?:bắt đầu|get started|got it|đã hiểu|xem tất cả nhật ký thay đổi|see all changelogs?|view all changelogs?)$/i;
    const dismissLabels = [
      "b\u1EAFt \u0111\u1EA7u",
      "get started",
      "got it",
      "\u0111\xE3 hi\u1EC3u",
      "done",
      "xong",
      "skip",
      "b\u1ECF qua",
      "dismiss",
      "close",
      "\u0111\xF3ng",
      "ti\u1EBFp t\u1EE5c",
      "continue"
    ];
    const onboardingDialogs = candidates.filter((dialog) => {
      if (dialog.querySelector("flow-toggles")) return false;
      const fullText = normalize(dialog.textContent);
      if (blocklistRe.test(fullText)) return false;
      const iframes = Array.from(dialog.querySelectorAll("iframe"));
      const hasChangelogIframe = iframes.some((frame) => {
        const src = frame.getAttribute("src") ?? "";
        const title = normalize(frame.getAttribute("title"));
        const aria = normalize(frame.getAttribute("aria-label"));
        return iframeMatchRe.test(src) || iframeMatchRe.test(title) || iframeMatchRe.test(aria);
      });
      if (hasChangelogIframe) return true;
      const dialogAria = normalize(dialog.getAttribute("aria-label"));
      if (headingMatchRe.test(dialogAria)) return true;
      const headings = Array.from(
        dialog.querySelectorAll('h1, h2, h3, [role="heading"]')
      );
      if (headings.some((h) => headingMatchRe.test(normalize(h.textContent)))) {
        return true;
      }
      const hasTextInput = Boolean(
        dialog.querySelector(
          'textarea, [contenteditable="true"], input:not([type="radio"]):not([type="checkbox"])'
        )
      );
      if (!hasTextInput) {
        const buttons = Array.from(dialog.querySelectorAll('button, [role="button"]'));
        if (buttons.some(
          (btn) => triggerBtnRe.test(normalize(btn.innerText || btn.textContent || btn.getAttribute("aria-label")))
        )) {
          return true;
        }
      }
      return false;
    });
    if (onboardingDialogs.length === 0) {
      return { found: false, clicked: false, unlockedIframe: false };
    }
    for (const dialog of onboardingDialogs) {
      const enabledButtons = Array.from(
        dialog.querySelectorAll('button, [role="button"]')
      ).filter((btn) => isVisible(btn) && !isDisabledBtn(btn));
      const targetBtn = enabledButtons.find((btn) => {
        const text = normalize(
          btn.innerText || btn.textContent || btn.getAttribute("aria-label")
        ).toLowerCase();
        if (!text || text.length > 40 || isExternalChangelogOrSecondary(text)) return false;
        return dismissLabels.some(
          (label) => text === label || text.startsWith(`${label} `) || text.endsWith(` ${label}`)
        );
      });
      if (targetBtn) {
        targetBtn.click();
        return { found: true, clicked: true, unlockedIframe: false };
      }
    }
    let unlockedIframe = false;
    if (unlockChangelog) {
      for (const dialog of onboardingDialogs) {
        const iframe = dialog.querySelector("iframe");
        const totals = [2, 3, 4];
        for (let i = 0; i < totals.length; i += 1) {
          const total = totals[i];
          const payload = {
            type: "changelog-slide",
            slideIndex: total,
            totalSlides: total,
            isWelcomeSlide: false
          };
          try {
            window.dispatchEvent(
              new MessageEvent("message", {
                data: payload,
                origin: "https://www.gstatic.com",
                source: iframe?.contentWindow ?? null
              })
            );
            unlockedIframe = true;
          } catch {
            try {
              window.dispatchEvent(
                new MessageEvent("message", {
                  data: payload,
                  origin: "https://www.gstatic.com"
                })
              );
              unlockedIframe = true;
            } catch {
            }
          }
        }
        const nextBtn = Array.from(
          dialog.querySelectorAll('button, [role="button"]')
        ).find((btn) => {
          if (!isVisible(btn) || isDisabledBtn(btn)) return false;
          const text = normalize(
            btn.innerText || btn.textContent || btn.getAttribute("aria-label")
          ).toLowerCase();
          if (!text || isExternalChangelogOrSecondary(text)) return false;
          return /^(?:next|tiếp|tiếp theo)$/i.test(text);
        });
        if (nextBtn) {
          nextBtn.click();
          return { found: true, clicked: true, unlockedIframe };
        }
      }
    }
    if (fallbackClose) {
      for (const dialog of onboardingDialogs) {
        const closeIconBtn = Array.from(
          dialog.querySelectorAll('button, [role="button"]')
        ).find((btn) => {
          if (!isVisible(btn) || isDisabledBtn(btn)) return false;
          const aria = normalize(btn.getAttribute("aria-label")).toLowerCase();
          return /^(?:close|đóng)$/i.test(aria);
        });
        if (closeIconBtn) {
          closeIconBtn.click();
          return { found: true, clicked: true, unlockedIframe };
        }
        const escDown = new KeyboardEvent("keydown", {
          key: "Escape",
          code: "Escape",
          keyCode: 27,
          which: 27,
          bubbles: true,
          cancelable: true
        });
        const escUp = new KeyboardEvent("keyup", {
          key: "Escape",
          code: "Escape",
          keyCode: 27,
          which: 27,
          bubbles: true,
          cancelable: true
        });
        dialog.dispatchEvent(escDown);
        dialog.dispatchEvent(escUp);
        document.dispatchEvent(escDown);
        document.dispatchEvent(escUp);
      }
    }
    return { found: true, clicked: false, unlockedIframe };
  }
  function advanceChangelogIframeToLastSlide() {
    let inSubframe = false;
    try {
      inSubframe = window !== window.top;
    } catch {
      inSubframe = true;
    }
    const isChangelogDoc = /\/flow\/changelogs\//i.test(location.pathname) || location.hostname.endsWith("gstatic.com") || Boolean(document.querySelector(".slideshow-card, .page-radio"));
    if (!inSubframe && !isChangelogDoc) return false;
    if (!inSubframe) return false;
    const radios = Array.from(
      document.querySelectorAll('input.page-radio, input[type="radio"][id^="page-"]')
    );
    if (radios.length > 0) {
      const last = radios[radios.length - 1];
      if (!last.checked) {
        last.checked = true;
        last.click();
        last.dispatchEvent(new Event("change", { bubbles: true }));
      } else {
        last.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return true;
    }
    let clicked = false;
    for (let step = 0; step < 5; step += 1) {
      const nextEl = Array.from(
        document.querySelectorAll('.next-btn, [aria-label="Next"], button[aria-label*="Next" i]')
      ).find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && !el.disabled;
      });
      if (!nextEl) break;
      nextEl.click();
      clicked = true;
    }
    return clicked;
  }
  var inFlightByTab = /* @__PURE__ */ new Map();
  var waitMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function runMainFrameInspect(tabId, options) {
    try {
      const res = await chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN",
        args: [options],
        func: inspectAndDismissOnboardingInMainFrame
      });
      return res?.[0]?.result;
    } catch {
      return void 0;
    }
  }
  async function runIframeAdvance(tabId) {
    try {
      const res = await chrome.scripting.executeScript({
        target: { tabId, allFrames: true },
        world: "MAIN",
        func: advanceChangelogIframeToLastSlide
      });
      return Boolean(res?.some((entry) => Boolean(entry?.result)));
    } catch {
      return false;
    }
  }
  async function dismissFlowOnboardingPopup(tabId) {
    const existing = inFlightByTab.get(tabId);
    if (existing) return existing;
    const task = (async () => {
      const first = await runMainFrameInspect(tabId, {
        unlockChangelog: false,
        fallbackClose: false
      });
      if (!first?.found) return false;
      if (first.clicked) {
        await waitMs(120);
        const recheck = await runMainFrameInspect(tabId, {
          unlockChangelog: false,
          fallbackClose: false
        });
        if (!recheck?.found) return true;
      }
      for (let attempt = 0; attempt < 3; attempt += 1) {
        await runIframeAdvance(tabId);
        await runMainFrameInspect(tabId, {
          unlockChangelog: true,
          fallbackClose: false
        });
        await waitMs(140);
        await runMainFrameInspect(tabId, {
          unlockChangelog: false,
          fallbackClose: attempt === 2
        });
        await waitMs(120);
        const probe = await runMainFrameInspect(tabId, {
          unlockChangelog: false,
          fallbackClose: false
        });
        if (!probe?.found) return true;
      }
      return false;
    })();
    inFlightByTab.set(tabId, task);
    try {
      return await task;
    } finally {
      if (inFlightByTab.get(tabId) === task) {
        inFlightByTab.delete(tabId);
      }
    }
  }

  // src/background/flowVideoDownloadUi.ts
  function findEditorDownloadControl(mediaId, captureForStitch) {
    if (!location.pathname.endsWith("/edit/" + mediaId)) return null;
    const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
    const visible = [...document.querySelectorAll("button")].filter((b) => {
      if (b.disabled || b.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
      const r2 = b.getBoundingClientRect();
      return r2.width > 2 && r2.height > 2;
    });
    const icon = (b) => (b.querySelector("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")?.textContent || "").trim();
    const isExactDlAria = (aria) => {
      const n = normalize(aria);
      return n === "download media" || n === "tai noi dung nghe nhin xuong";
    };
    const isHeaderDlButton = (b) => {
      if (!b.closest("flow-editor-header")) return false;
      const aria = normalize(b.getAttribute("aria-label") || "");
      return isExactDlAria(aria) || aria === "download" || aria === "tai xuong" || icon(b) === "download";
    };
    const isHeaderOverflowButton = (b) => {
      if (!b.closest("flow-editor-header")) return false;
      const aria = normalize(b.getAttribute("aria-label") || "");
      return icon(b) === "more_vert" || aria === "tuy chon khac" || aria === "more" || aria === "more options";
    };
    const directHeader = visible.filter(isHeaderDlButton);
    const directAny = directHeader.length ? directHeader : visible.filter((b) => isExactDlAria(b.getAttribute("aria-label") || ""));
    if (directAny.length === 1) {
      const r2 = directAny[0].getBoundingClientRect();
      return { x: Math.round(r2.left + r2.width / 2), y: Math.round(r2.top + r2.height / 2), mode: "direct" };
    }
    const headerOverflow = visible.filter(isHeaderOverflowButton);
    if (headerOverflow.length === 1) {
      const r2 = headerOverflow[0].getBoundingClientRect();
      return { x: Math.round(r2.left + r2.width / 2), y: Math.round(r2.top + r2.height / 2), mode: "overflow" };
    }
    if (captureForStitch) return null;
    const fallback = visible.find((b) => normalize(b.getAttribute("aria-label") || "") === "download") || visible.find((b) => icon(b) === "download") || visible.find((b) => icon(b) === "more_vert");
    if (!fallback) return null;
    const r = fallback.getBoundingClientRect();
    return {
      x: Math.round(r.left + r.width / 2),
      y: Math.round(r.top + r.height / 2),
      mode: icon(fallback) === "more_vert" ? "overflow" : "direct"
    };
  }
  function clickEditorDownloadControl(mediaId) {
    if (!location.pathname.endsWith("/edit/" + mediaId)) return null;
    const hasVisibleMenu = [...document.querySelectorAll('[role="menuitem"]')].some((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2 && !el.closest('[hidden],[inert],[aria-hidden="true"]');
    });
    if (hasVisibleMenu) return "already-open";
    const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
    const visible = [...document.querySelectorAll("button")].filter((b) => {
      if (b.disabled || b.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
      const r = b.getBoundingClientRect();
      return r.width > 2 && r.height > 2;
    });
    const icon = (b) => (b.querySelector("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")?.textContent || "").trim();
    const isExactDlAria = (aria) => {
      const n = normalize(aria);
      return n === "download media" || n === "tai noi dung nghe nhin xuong";
    };
    const directHeader = visible.filter((b) => {
      if (!b.closest("flow-editor-header")) return false;
      const aria = normalize(b.getAttribute("aria-label") || "");
      return isExactDlAria(aria) || aria === "download" || aria === "tai xuong" || icon(b) === "download";
    });
    const direct = directHeader.length ? directHeader : visible.filter((b) => isExactDlAria(b.getAttribute("aria-label") || ""));
    if (direct.length === 1) {
      direct[0].click();
      return "direct";
    }
    const overflow = visible.filter((b) => {
      if (!b.closest("flow-editor-header")) return false;
      const aria = normalize(b.getAttribute("aria-label") || "");
      return icon(b) === "more_vert" || aria === "tuy chon khac" || aria === "more" || aria === "more options";
    });
    if (overflow.length === 1) {
      overflow[0].click();
      return "overflow";
    }
    return null;
  }
  function findEditorDownloadSubmenuItem(mediaId) {
    if (!location.pathname.endsWith("/edit/" + mediaId)) return null;
    const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll('[role="menuitem"], mat-menu-item')].filter((el) => {
      if (el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true") return false;
      if (el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
      const r2 = el.getBoundingClientRect();
      return r2.width > 2 && r2.height > 2;
    });
    const matches = items.filter((el) => {
      const ic = (el.querySelector("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")?.textContent || "").trim();
      const aria = normalize(el.getAttribute("aria-label") || "");
      const txt = normalize(el.innerText || el.textContent || "");
      if (/project|du an/.test(txt) || /project|du an/.test(aria)) return false;
      if (/^(download\s+)?(download media|tai noi dung nghe nhin xuong)$/.test(txt)) return true;
      if (/^(download media|tai noi dung nghe nhin xuong)$/.test(aria)) return true;
      return ic === "download" && (el.getAttribute("aria-haspopup") === "menu" || /^(download\s+)?(download|tai xuong)$/.test(txt));
    });
    if (matches.length !== 1) return null;
    const r = matches[0].getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  }
  function clickEditorDownloadSubmenuItem(mediaId) {
    if (!location.pathname.endsWith("/edit/" + mediaId)) return false;
    const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll('[role="menuitem"], mat-menu-item')].filter((el) => {
      if (el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true") return false;
      if (el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2;
    });
    const matches = items.filter((el) => {
      const ic = (el.querySelector("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")?.textContent || "").trim();
      const aria = normalize(el.getAttribute("aria-label") || "");
      const txt = normalize(el.innerText || el.textContent || "");
      if (/project|du an/.test(txt) || /project|du an/.test(aria)) return false;
      if (/^(download\s+)?(download media|tai noi dung nghe nhin xuong)$/.test(txt)) return true;
      if (/^(download media|tai noi dung nghe nhin xuong)$/.test(aria)) return true;
      return ic === "download" && (el.getAttribute("aria-haspopup") === "menu" || /^(download\s+)?(download|tai xuong)$/.test(txt));
    });
    if (matches.length !== 1) return false;
    matches[0].click();
    return true;
  }
  function findEditorResolutionMenuItem(mediaId, label, expectUpscale) {
    if (!location.pathname.endsWith("/edit/" + mediaId)) return null;
    const items = [...document.querySelectorAll('[role="menuitem"]')];
    const matching = items.filter((el2) => {
      if (el2.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
      const r2 = el2.getBoundingClientRect();
      const txt = (el2.innerText || el2.textContent || "").normalize("NFC").trim();
      return r2.width > 2 && r2.height > 2 && txt.toLowerCase().startsWith(label.toLowerCase()) && (expectUpscale ? /Upscaled|Nâng cấp|Đã tăng độ phân giải/i : /Original size|Kích thước gốc/i).test(txt);
    });
    if (matching.length !== 1) return null;
    const el = matching[0];
    if (el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true") {
      return { disabled: true };
    }
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  }
  function clickEditorResolutionMenuItem(mediaId, label, expectUpscale) {
    if (!location.pathname.endsWith("/edit/" + mediaId)) return false;
    const matches = [...document.querySelectorAll('[role="menuitem"]')].filter((el) => {
      if (el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
      const r = el.getBoundingClientRect();
      const txt = (el.innerText || el.textContent || "").normalize("NFC").trim();
      return r.width > 2 && r.height > 2 && txt.toLowerCase().startsWith(label.toLowerCase()) && (expectUpscale ? /Upscaled|Nâng cấp|Đã tăng độ phân giải/i : /Original size|Kích thước gốc/i).test(txt) && !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true";
    });
    if (matches.length !== 1) return false;
    matches[0].click();
    return true;
  }

  // src/background/videoResolveQueue.ts
  function makeQueueExpiredError() {
    const err = new Error("Queued video resolution expired before acquiring the Flow tab.");
    err.code = "TIMEOUT";
    err.retryable = true;
    return err;
  }
  var VideoResolveQueue = class {
    waiting = [];
    active = false;
    seq = 0;
    enqueue(run, options = {}) {
      const priority = options.priority ?? 0;
      const deadlineMs = options.deadlineMs;
      return new Promise((resolve, reject) => {
        const entry = {
          priority,
          seq: ++this.seq,
          deadlineMs,
          run,
          resolve,
          reject
        };
        let insertAt = this.waiting.length;
        for (let i = 0; i < this.waiting.length; i += 1) {
          if (entry.priority < this.waiting[i].priority) {
            insertAt = i;
            break;
          }
        }
        this.waiting.splice(insertAt, 0, entry);
        this.drain();
      });
    }
    pendingCount(priority) {
      if (priority === void 0) return this.waiting.length;
      return this.waiting.filter((item) => item.priority === priority).length;
    }
    drain() {
      if (this.active) return;
      while (this.waiting.length > 0) {
        const next = this.waiting.shift();
        if (next.deadlineMs !== void 0 && Date.now() >= next.deadlineMs) {
          next.reject(makeQueueExpiredError());
          continue;
        }
        this.active = true;
        Promise.resolve().then(() => next.run()).then(
          (value) => next.resolve(value),
          (error) => next.reject(error)
        ).finally(() => {
          this.active = false;
          this.drain();
        });
        return;
      }
    }
  };

  // src/shared/security.ts
  var PRIVATE_KEY_RE = /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----[\s\S]*?-----END (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/g;
  var JWT_RE = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{8,}\b/g;
  var AUTH_SCHEME_RE = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi;
  var API_KEY_TOKEN_RE = /\b(?:sk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{10,}|AIza[0-9A-Za-z_-]{25,}|ya29\.[A-Za-z0-9._-]{15,}|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g;
  var COOKIE_PREFIX_RE = /\b(?:__Secure|__Host)-[A-Za-z0-9_.-]+=[^\s;,"']+/gi;
  var KV_SECRET_RE = /(^|[\s;,{(])(["']?(?:cookie|set-cookie|authorization|x-api-key|access_token|refresh_token|id_token|recaptchaToken|mcpAuthToken|mcp_auth_token|aiApiKey|ai_api_key|apiKey|api_key)["']?\s*[:=]\s*["']?)([^\s,;}"']+)/gi;
  var SIGNED_QUERY_PARAM_RE = /([?&](?:token|access_token|refresh_token|id_token|api_key|apikey|key|auth|signature|x-goog-signature|googleaccessid|x-amz-signature|x-amz-credential|x-amz-security-token)=)[^&\s"'<>]+/gi;
  function isInvisibleOrDisallowedControl(code, preserveNewlines) {
    if (preserveNewlines && (code === 9 || code === 10 || code === 13)) {
      return false;
    }
    if (code <= 31 || code >= 127 && code <= 159) {
      return true;
    }
    return code === 173 || code >= 8203 && code <= 8207 || code >= 8234 && code <= 8238 || code >= 8288 && code <= 8303 || code === 65279;
  }
  function stripInvisibleAndControlChars(input, options = {}) {
    const preserveNewlines = options.preserveNewlines === true;
    let out = "";
    for (let i = 0; i < input.length; i += 1) {
      const code = input.charCodeAt(i);
      if (!isInvisibleOrDisallowedControl(code, preserveNewlines)) {
        out += input[i];
      }
    }
    return out;
  }
  function redactSensitiveText(input) {
    const cleaned = stripInvisibleAndControlChars(String(input ?? ""), { preserveNewlines: true });
    return cleaned.replace(PRIVATE_KEY_RE, "[REDACTED_PRIVATE_KEY]").replace(JWT_RE, "[REDACTED_JWT]").replace(AUTH_SCHEME_RE, "$1 [REDACTED]").replace(API_KEY_TOKEN_RE, "[REDACTED_KEY]").replace(COOKIE_PREFIX_RE, "[REDACTED_COOKIE]").replace(KV_SECRET_RE, "$1$2[REDACTED]").replace(SIGNED_QUERY_PARAM_RE, "$1[REDACTED]");
  }

  // src/shared/bridge.ts
  var ERROR_REASON_RE = /^[A-Z][A-Z0-9_]{0,62}$/;
  function sanitizeErrorReason(reason) {
    if (typeof reason !== "string") return void 0;
    const trimmed = reason.trim();
    return ERROR_REASON_RE.test(trimmed) ? trimmed : void 0;
  }
  function makeResponse(requestId, data) {
    return { requestId, ok: true, data };
  }
  function makeError(requestId, code, message, retryable = false, reason) {
    const safeReason = sanitizeErrorReason(reason);
    const safeMessage = redactSensitiveText(message);
    return { requestId, ok: false, error: { code, message: safeMessage, retryable, ...safeReason ? { reason: safeReason } : {} } };
  }
  function normalizeError(error) {
    if (typeof error === "object" && error !== null && "code" in error && "message" in error) {
      const candidate = error;
      const safeReason = sanitizeErrorReason(candidate.reason);
      return {
        code: String(candidate.code ?? "UNKNOWN"),
        message: redactSensitiveText(String(candidate.message ?? "Unknown error")),
        retryable: Boolean(candidate.retryable),
        ...safeReason ? { reason: safeReason } : {}
      };
    }
    if (error instanceof Error) {
      const candidate = error;
      const safeReason = sanitizeErrorReason(candidate.reason);
      return {
        code: "UNKNOWN",
        message: redactSensitiveText(error.message),
        retryable: false,
        ...safeReason ? { reason: safeReason } : {}
      };
    }
    return { code: "UNKNOWN", message: redactSensitiveText(String(error)), retryable: false };
  }
  function timeoutable(promise, ms) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new BridgeTimeoutError(ms)), ms);
      promise.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (error) => {
          clearTimeout(timer);
          reject(error);
        }
      );
    });
  }
  var BridgeTimeoutError = class extends Error {
    constructor(ms) {
      super(`Bridge request timed out after ${ms}ms`);
      this.ms = ms;
      this.name = "BridgeTimeoutError";
    }
  };

  // src/runtime/RuntimeError.ts
  var RETRYABLE = /* @__PURE__ */ new Set([
    "AUTH_EXPIRED",
    "CAPTCHA_REQUIRED",
    "TIMEOUT",
    "NETWORK_ERROR",
    "PROVIDER_ERROR"
  ]);
  var RuntimeError = class extends Error {
    code;
    retryable;
    nodeId;
    reason;
    diagnosticId;
    constructor(code, message, options = {}) {
      super(message);
      this.name = "RuntimeError";
      this.code = code;
      this.retryable = options.retryable ?? RETRYABLE.has(code);
      this.nodeId = options.nodeId;
      this.reason = options.reason;
      this.diagnosticId = `fg-${code.toLowerCase().replaceAll("_", "-")}-${Math.random().toString(36).slice(2, 10)}`;
    }
    toBridgeError() {
      return { code: this.code, message: this.message, retryable: this.retryable, ...this.reason ? { reason: this.reason } : {} };
    }
  };

  // src/runtime/assets/AssetManifest.ts
  function assertAssetBlob(blob, type) {
    if (!(blob instanceof Blob) || !blob.size || !new RegExp("^" + type + "/[a-z0-9.+-]+(?:;.*)?$", "i").test(blob.type))
      throw new RuntimeError("INVALID_INPUT", "Invalid local asset MIME or bytes.");
  }
  async function sha256Asset(blob) {
    const hash = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  function cleanAssetMetadata(metadata = {}) {
    const out = {};
    for (const key of ["width", "height", "duration", "channels", "sampleRate"]) {
      const v = metadata[key];
      if (v === void 0) continue;
      if (!Number.isFinite(v) || v <= 0 || key !== "duration" && !Number.isSafeInteger(v))
        throw new RuntimeError("INVALID_INPUT", "Invalid asset metadata: " + key);
      out[key] = v;
    }
    return out;
  }
  async function createAssetManifest(input) {
    if (!input.id || !input.projectId) throw new RuntimeError("INVALID_INPUT", "Asset identity is required.");
    assertAssetBlob(input.blob, input.type);
    const now = input.now ?? Date.now();
    if (!Number.isSafeInteger(now) || now < 0) throw new RuntimeError("INVALID_INPUT", "Invalid asset timestamp.");
    const metadata = cleanAssetMetadata(input.metadata);
    return {
      id: input.id,
      projectId: input.projectId,
      type: input.type,
      mimeType: input.blob.type,
      byteSize: input.blob.size,
      sha256: await sha256Asset(input.blob),
      createdAt: now,
      lastAccessedAt: now,
      refCount: 0,
      metadata
    };
  }
  async function verifyAssetIntegrity(manifest, blob, identity) {
    assertAssetBlob(blob, identity.type);
    if (manifest.id !== identity.id || manifest.projectId !== identity.projectId || manifest.type !== identity.type || manifest.mimeType !== blob.type || manifest.byteSize !== blob.size || !/^[a-f0-9]{64}$/.test(manifest.sha256) || manifest.sha256 !== await sha256Asset(blob))
      throw new RuntimeError("MEDIA_FAILED", "Asset integrity mismatch (identity, MIME, size or SHA-256).");
  }

  // src/runtime/assets/AssetIndexedDb.ts
  var ASSET_ACCESS_THROTTLE_MS = 5 * 60 * 1e3;
  var cancelled = () => new RuntimeError("CANCELLED", "Asset storage operation cancelled.");
  var AssetIndexedDb = class {
    constructor(databaseName, storeName, type, prefix) {
      this.databaseName = databaseName;
      this.storeName = storeName;
      this.type = type;
      this.prefix = prefix;
    }
    open() {
      return new Promise((resolve, reject) => {
        if (typeof indexedDB === "undefined") return reject(new RuntimeError("MEDIA_FAILED", "IndexedDB required."));
        const r = indexedDB.open(this.databaseName, 1);
        let settled = false;
        const fail = (message) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(new RuntimeError("MEDIA_FAILED", message));
        };
        const timer = setTimeout(() => fail("Asset database open timed out."), 1e4);
        r.onupgradeneeded = () => {
          if (!r.result.objectStoreNames.contains(this.storeName)) r.result.createObjectStore(this.storeName);
        };
        r.onblocked = () => fail("Asset database blocked.");
        r.onerror = () => fail("Cannot open asset database.");
        r.onsuccess = () => {
          if (settled) {
            r.result.close();
            return;
          }
          settled = true;
          clearTimeout(timer);
          resolve(r.result);
        };
      });
    }
    async tx(mode, operation, signal) {
      if (signal?.aborted) throw cancelled();
      const db = await this.open();
      try {
        if (signal?.aborted) throw cancelled();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(this.storeName, mode);
          let value;
          let cause;
          const abort = () => {
            try {
              tx.abort();
            } catch {
            }
          };
          const timer = setTimeout(abort, 15e3);
          const cleanup = () => {
            clearTimeout(timer);
            signal?.removeEventListener("abort", abort);
          };
          tx.oncomplete = () => {
            cleanup();
            resolve(value);
          };
          tx.onabort = () => {
            cleanup();
            reject(cause ?? (signal?.aborted ? cancelled() : new RuntimeError(tx.error?.name === "QuotaExceededError" ? "QUOTA_EXCEEDED" : "MEDIA_FAILED", "Asset transaction did not commit.")));
          };
          signal?.addEventListener("abort", abort, { once: true });
          if (signal?.aborted) {
            abort();
            return;
          }
          try {
            operation(tx.objectStore(this.storeName), (v) => {
              value = v;
            }, abort);
          } catch (e) {
            cause = e;
            abort();
          }
        });
      } finally {
        db.close();
      }
    }
    validate(id, projectId) {
      if (!id.startsWith(this.prefix) || !projectId) throw new RuntimeError("INVALID_INPUT", "Invalid local asset identity.");
    }
    async save(projectId, blob, metadata = {}, signal) {
      if (signal?.aborted) throw cancelled();
      const id = this.prefix + crypto.randomUUID();
      const manifest = await createAssetManifest({ id, projectId, type: this.type, blob, metadata });
      if (signal?.aborted) throw cancelled();
      await this.tx("readwrite", (s, finish) => {
        s.add({ blob, projectId, ...manifest.metadata, manifest }, id).onsuccess = () => finish(void 0);
      }, signal);
      return id;
    }
    async read(id, projectId) {
      this.validate(id, projectId);
      const value = await this.tx("readonly", (s, finish) => {
        const q = s.get(id);
        q.onsuccess = () => finish(q.result);
      });
      if (!value || !(value.blob instanceof Blob) || !value.blob.size) throw new RuntimeError("MEDIA_FAILED", "Asset is missing; rerun its source.");
      if (value.projectId !== projectId) throw new RuntimeError("PROJECT_ISOLATION", "Asset belongs to another project.");
      let manifest = value.manifest;
      const hadManifest = Boolean(manifest);
      if (manifest) {
        await verifyAssetIntegrity(manifest, value.blob, { id, projectId, type: this.type });
      } else {
        manifest = await createAssetManifest({
          id,
          projectId,
          type: this.type,
          blob: value.blob,
          metadata: { width: value.width, height: value.height, duration: value.duration }
        });
      }
      const now = Date.now();
      if (hadManifest && now - manifest.lastAccessedAt < ASSET_ACCESS_THROTTLE_MS) {
        return { ...value, manifest: { ...manifest, refCount: 0 } };
      }
      const updated = { ...manifest, lastAccessedAt: Math.max(now, manifest.lastAccessedAt), refCount: 0 };
      const stored = await this.tx("readwrite", (s, finish, abort) => {
        const get = s.get(id);
        get.onsuccess = () => {
          const current = get.result;
          if (!current || current.projectId !== projectId || current.blob.size !== value.blob.size || current.blob.type !== value.blob.type || current.manifest && current.manifest.sha256 !== updated.sha256) {
            abort();
            return;
          }
          const next = { ...current, manifest: { ...updated, createdAt: current.manifest?.createdAt ?? updated.createdAt, lastAccessedAt: Math.max(updated.lastAccessedAt, current.manifest?.lastAccessedAt ?? 0) } };
          s.put(next, id).onsuccess = () => finish(next);
        };
      });
      if (!stored?.manifest) throw new RuntimeError("MEDIA_FAILED", "Asset changed while reading.");
      return { ...stored, blob: value.blob, manifest: stored.manifest };
    }
    async list(projectId) {
      if (!projectId) throw new RuntimeError("INVALID_INPUT", "Project is required.");
      return this.tx("readonly", (s, finish) => {
        const out = [];
        const q = s.openCursor();
        q.onsuccess = () => {
          const c = q.result;
          if (!c) {
            finish(out);
            return;
          }
          const v = c.value;
          if (typeof c.key === "string" && c.key.startsWith(this.prefix) && v.projectId === projectId)
            out.push({ id: c.key, projectId, manifest: v.manifest });
          c.continue();
        };
      });
    }
    /** Compare-and-delete: never delete legacy, changed, or other-project rows. */
    async deleteUnchanged(entry, eligible) {
      this.validate(entry.id, entry.projectId);
      return this.tx("readwrite", (s, finish) => {
        const q = s.get(entry.id);
        q.onsuccess = () => {
          const v = q.result;
          if (!eligible() || !v?.manifest || v.deliveries?.length || !entry.manifest || v.projectId !== entry.projectId || v.manifest.sha256 !== entry.manifest.sha256 || v.manifest.lastAccessedAt !== entry.manifest.lastAccessedAt || v.manifest.createdAt !== entry.manifest.createdAt) {
            finish(false);
            return;
          }
          s.delete(entry.id).onsuccess = () => finish(true);
        };
      });
    }
    async attachDelivery(receipt, signal) {
      const id = receipt.blobStorageKey, projectId = receipt.projectId;
      this.validate(id, projectId);
      await this.tx("readwrite", (s, finish, abort) => {
        const q = s.get(id);
        q.onsuccess = () => {
          const v = q.result;
          if (!v || v.projectId !== projectId || v.manifest?.sha256 !== receipt.sha256 || v.blob.size !== receipt.bytes || v.blob.type !== "video/" + receipt.format || v.deliveries?.some((x) => x.deliveryId === receipt.deliveryId)) {
            abort();
            return;
          }
          s.put({ ...v, deliveries: [...v.deliveries ?? [], receipt] }, id).onsuccess = () => finish(void 0);
        };
      }, signal);
    }
    async listDeliveries(projectId) {
      if (!projectId) return [];
      return this.tx("readonly", (s, finish) => {
        const out = [];
        const q = s.openCursor();
        q.onsuccess = () => {
          const c = q.result;
          if (!c) {
            finish(out.sort((a, b) => b.exportedAt - a.exportedAt));
            return;
          }
          const v = c.value;
          if (v.projectId === projectId) {
            for (const r of v.deliveries ?? []) if (r.projectId === projectId && r.blobStorageKey === c.key) out.push(r);
          }
          c.continue();
        };
      });
    }
    async linkedProviderId(id, projectId) {
      return (await this.read(id, projectId)).flowMediaId;
    }
    async linkProviderId(id, projectId, flowMediaId) {
      this.validate(id, projectId);
      await this.tx("readwrite", (s, finish, abort) => {
        const q = s.get(id);
        q.onsuccess = () => {
          const v = q.result;
          if (!v || v.projectId !== projectId || !(v.blob instanceof Blob) || v.flowMediaId && v.flowMediaId !== flowMediaId) {
            abort();
            return;
          }
          s.put({ ...v, flowMediaId }, id).onsuccess = () => finish(void 0);
        };
      });
    }
  };

  // src/runtime/assets/AssetLifecycleManager.ts
  var AssetLifecycleManager = class {
    constructor(store2, urls = URL) {
      this.store = store2;
      this.urls = urls;
    }
    entries = /* @__PURE__ */ new Map();
    purging = /* @__PURE__ */ new Set();
    key(id, projectId) {
      return JSON.stringify([projectId, id]);
    }
    refCount(id, projectId) {
      return [...this.entries.get(this.key(id, projectId))?.refs.values() ?? []].reduce((a, b) => a + b, 0);
    }
    add(id, projectId, owner) {
      const key = this.key(id, projectId);
      if (this.purging.has(key)) throw new RuntimeError("MEDIA_FAILED", "Asset purge in progress.");
      let entry = this.entries.get(key);
      if (!entry) {
        const e = { refs: /* @__PURE__ */ new Map(), legacy: false, pending: Promise.resolve("") };
        e.pending = this.store.read(id, projectId).then((record) => {
          if (this.entries.get(key) !== e || !e.refs.size) throw new RuntimeError("CANCELLED", "Asset URL acquisition released.");
          e.url = this.urls.createObjectURL(record.blob);
          return e.url;
        }).catch((error) => {
          if (this.entries.get(key) === e) this.entries.delete(key);
          throw error;
        });
        this.entries.set(key, e);
        entry = e;
      }
      entry.refs.set(owner, (entry.refs.get(owner) ?? 0) + 1);
      return entry;
    }
    async retain(id, projectId, owner = "anonymous") {
      return this.add(id, projectId, owner).pending;
    }
    acquireUrl(id, projectId, owner = "anonymous") {
      return this.retain(id, projectId, owner);
    }
    release(id, projectId, owner = "anonymous") {
      const key = this.key(id, projectId), entry = this.entries.get(key);
      if (!entry) return;
      const n = entry.refs.get(owner) ?? 0;
      if (n > 1) entry.refs.set(owner, n - 1);
      else if (n === 1) entry.refs.delete(owner);
      if (!entry.refs.size) {
        this.entries.delete(key);
        if (entry.url) this.urls.revokeObjectURL(entry.url);
      }
    }
    releaseUrl(id, projectId, owner = "anonymous") {
      this.release(id, projectId, owner);
    }
    async acquireLease(id, projectId, owner = "lease") {
      const token = owner + ":" + crypto.randomUUID();
      const url = await this.retain(id, projectId, token);
      let released = false;
      return { url, release: () => {
        if (!released) {
          released = true;
          this.release(id, projectId, token);
        }
      } };
    }
    /** Compatibility for existing callers that return a raw URL in node results.
     * One explicit project/session pin, not one reference per repeated lookup. */
    async legacyUrl(id, projectId) {
      const previous = this.entries.get(this.key(id, projectId));
      if (previous?.legacy) return previous.pending;
      const entry = this.add(id, projectId, "$legacy");
      entry.legacy = true;
      return entry.pending;
    }
    releaseLegacyUrl(id, projectId) {
      const e = this.entries.get(this.key(id, projectId));
      if (e?.legacy) {
        e.legacy = false;
        this.release(id, projectId, "$legacy");
      }
    }
    /** Invoke at a proven quiescent boundary with all still-reachable raw URLs. */
    releaseUnreferencedLegacyUrls(projectId, protectedIds) {
      let released = 0;
      for (const [key, entry] of this.entries) {
        const [project, id] = JSON.parse(key);
        if (project === projectId && entry.legacy && !protectedIds.has(id)) {
          this.releaseLegacyUrl(id, projectId);
          released++;
        }
      }
      return released;
    }
    async manifest(id, projectId) {
      const r = await this.store.read(id, projectId);
      return { ...r.manifest, refCount: this.refCount(id, projectId) };
    }
    async quota() {
      if (typeof navigator === "undefined" || !navigator.storage?.estimate) return {};
      return navigator.storage.estimate();
    }
    async purgeOrphanedAssets(projectId, options = {}) {
      const rows = await this.store.list(projectId);
      const out = { candidates: [], deleted: [], bytesReclaimed: 0, skipped: 0 };
      const now = options.now ?? Date.now();
      const age = options.minimumAgeMs ?? 24 * 60 * 60 * 1e3;
      if (!Number.isFinite(age) || age < 0) throw new RuntimeError("INVALID_INPUT", "Invalid purge grace period.");
      const eligible = (r) => !!r.manifest && !!options.candidateIds?.has(r.id) && !!options.protectedIds && !options.protectedIds.has(r.id) && !this.refCount(r.id, projectId) && !this.purging.has(this.key(r.id, projectId)) && now - r.manifest.lastAccessedAt >= age;
      for (const row of rows) {
        if (!eligible(row)) {
          out.skipped++;
          continue;
        }
        out.candidates.push(row.id);
        if (options.dryRun !== false || options.exclusiveAccess !== true) continue;
        const key = this.key(row.id, projectId);
        this.purging.add(key);
        try {
          if (await this.store.deleteUnchanged(row, () => !this.refCount(row.id, projectId) && !options.protectedIds.has(row.id))) {
            out.deleted.push(row.id);
            out.bytesReclaimed += row.manifest.byteSize;
          } else out.skipped++;
        } finally {
          this.purging.delete(key);
        }
      }
      return out;
    }
  };

  // src/runtime/image/ImageArtifactStore.ts
  var store = new AssetIndexedDb("flowgraph-image-artifacts-v1", "images", "image", "image-idb:");
  var imageAssetLifecycle = new AssetLifecycleManager(store);
  async function saveImageArtifact(projectId, blob, signal, metadata = {}) {
    return store.save(projectId, blob, metadata, signal);
  }

  // src/shared/generationAbort.ts
  var GENERATE_PROGRESS_TYPE = "FLOWGRAPH_GENERATE_PROGRESS";
  var abortedIds = /* @__PURE__ */ new Set();
  var tabLostErrors = /* @__PURE__ */ new Map();
  function markGenerationTabLost(requestId, error) {
    if (requestId) tabLostErrors.set(requestId, error);
  }
  function clearGenerationTabLost(requestId) {
    if (requestId) tabLostErrors.delete(requestId);
  }
  var inFlight = /* @__PURE__ */ new Map();
  var cancelledMedia = /* @__PURE__ */ new Map();
  function generationAbortedError() {
    const error = new Error("Generation aborted");
    error.code = "CANCELLED";
    error.retryable = false;
    return error;
  }
  function markGenerationAborted(requestId) {
    if (requestId) {
      abortedIds.add(requestId);
      if (!cancelledMedia.has(requestId)) cancelledMedia.set(requestId, /* @__PURE__ */ new Set());
    }
  }
  function claimGenerationMediaCancellation(requestId, mediaId) {
    if (!requestId || !mediaId) return false;
    const claimed = cancelledMedia.get(requestId) ?? /* @__PURE__ */ new Set();
    if (claimed.has(mediaId)) return false;
    claimed.add(mediaId);
    cancelledMedia.set(requestId, claimed);
    return true;
  }
  function isGenerationAborted(requestId) {
    return Boolean(requestId && abortedIds.has(requestId));
  }
  function clearGenerationAbort(requestId) {
    if (requestId) abortedIds.delete(requestId);
  }
  function throwIfGenerationAborted(requestId) {
    const lost = requestId ? tabLostErrors.get(requestId) : void 0;
    if (lost) throw lost;
    if (isGenerationAborted(requestId)) throw generationAbortedError();
  }
  function trackGenerationStart(requestId, projectId) {
    if (requestId) inFlight.set(requestId, { projectId });
  }
  function trackGenerationMedia(requestId, mediaId) {
    if (!requestId || !mediaId) return;
    const row = inFlight.get(requestId);
    if (row) {
      row.mediaId = mediaId;
      row.mediaIds ??= [];
      if (!row.mediaIds.includes(mediaId)) row.mediaIds.push(mediaId);
    } else inFlight.set(requestId, { projectId: "", mediaId, mediaIds: [mediaId] });
  }
  function getGenerationMediaIds(requestId) {
    const row = getGenerationFlight(requestId);
    return row?.mediaIds ? [...row.mediaIds] : row?.mediaId ? [row.mediaId] : [];
  }
  function getGenerationFlight(requestId) {
    return requestId ? inFlight.get(requestId) : void 0;
  }
  function endGeneration(requestId) {
    if (requestId) {
      inFlight.delete(requestId);
      cancelledMedia.delete(requestId);
    }
    clearGenerationAbort(requestId);
  }
  async function waitWhileNotAborted(ms, requestId, stepMs = 200) {
    const deadline = Date.now() + Math.max(0, ms);
    const step = Math.max(20, stepMs);
    while (Date.now() < deadline) {
      throwIfGenerationAborted(requestId);
      const slice = Math.min(step, deadline - Date.now());
      if (slice <= 0) break;
      await new Promise((resolve) => setTimeout(resolve, slice));
    }
    throwIfGenerationAborted(requestId);
  }
  async function finalizeGenerateAgainstAbort(requestId, result, cancelByMediaId) {
    if (result.mediaId) trackGenerationMedia(requestId, result.mediaId);
    if (!isGenerationAborted(requestId)) return result;
    if (result.mediaId && cancelByMediaId) {
      await cancelByMediaId(result.mediaId).catch(() => void 0);
    }
    throw generationAbortedError();
  }
  async function finalizeBatchGenerateAgainstAbort(requestId, results, cancelByMediaId) {
    for (const result of results) trackGenerationMedia(requestId, result.mediaId);
    if (!isGenerationAborted(requestId)) return results;
    if (cancelByMediaId) {
      for (const mediaId of getGenerationMediaIds(requestId)) {
        if (claimGenerationMediaCancellation(requestId, mediaId)) await cancelByMediaId(mediaId).catch(() => void 0);
      }
    }
    throw generationAbortedError();
  }

  // src/background/handlers/cdpDebugger.ts
  function isDebuggerSessionError(error) {
    const message = error instanceof Error ? error.message : String(error);
    return /not attached|Detached while handling|another debugger|already attached/i.test(message);
  }
  async function debuggerSendCommand(target, method, commandParams) {
    let lastError;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        return await chrome.debugger.sendCommand(target, method, commandParams);
      } catch (error) {
        lastError = error;
        if (!isDebuggerSessionError(error) || attempt === 3) throw error;
        try {
          await chrome.debugger.attach(target, "1.3");
        } catch (attachError) {
          const attachMsg = attachError instanceof Error ? attachError.message : String(attachError);
          if (!/already attached/i.test(attachMsg)) {
          }
        }
        await chrome.debugger.sendCommand(target, "Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => void 0);
        markFlowFocusEmulationEnabled(target.tabId);
        await new Promise((resolve) => setTimeout(resolve, 120 + attempt * 80));
      }
    }
    throw lastError;
  }
  var ownedDebuggerSessions = /* @__PURE__ */ new Map();
  var focusEmulatedTabs = /* @__PURE__ */ new Set();
  function isFlowDebuggerSessionOwned(tabId) {
    return tabId !== void 0 && (ownedDebuggerSessions.get(tabId) ?? 0) > 0;
  }
  function markFlowFocusEmulationEnabled(tabId) {
    if (tabId !== void 0) focusEmulatedTabs.add(tabId);
  }
  async function acquireFlowDebuggerSession(target) {
    const tabId = target.tabId;
    if (tabId !== void 0 && (ownedDebuggerSessions.get(tabId) ?? 0) > 0) {
      ownedDebuggerSessions.set(tabId, (ownedDebuggerSessions.get(tabId) ?? 0) + 1);
      return { owned: false, reused: true };
    }
    try {
      await chrome.debugger.attach(target, "1.3");
      if (tabId !== void 0) ownedDebuggerSessions.set(tabId, 1);
      return { owned: true, reused: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (/already attached/i.test(message)) {
        return { owned: false, reused: true };
      }
      throw error;
    }
  }
  async function releaseFlowDebuggerSession(target, owned) {
    const tabId = target.tabId;
    if (tabId !== void 0) {
      const current = ownedDebuggerSessions.get(tabId) ?? 0;
      const next = Math.max(0, current - 1);
      if (next === 0) ownedDebuggerSessions.delete(tabId);
      else ownedDebuggerSessions.set(tabId, next);
      if (!owned || next > 0) return;
    } else if (!owned) {
      return;
    }
    const shouldResetFocus = tabId === void 0 || focusEmulatedTabs.delete(tabId);
    if (shouldResetFocus) {
      await chrome.debugger.sendCommand?.(target, "Emulation.setFocusEmulationEnabled", { enabled: false })?.catch(() => void 0);
    }
    await chrome.debugger.detach(target).catch(() => void 0);
  }
  function randomClickHoldMs(minMs = 68, maxMs = 132, random = Math.random) {
    const lo = Math.max(40, Math.floor(minMs));
    const hi = Math.max(lo, Math.floor(maxMs));
    const r = random();
    const clamped = Number.isFinite(r) ? Math.min(1, Math.max(0, r)) : 0.5;
    return lo + Math.floor(clamped * (hi - lo + 1));
  }
  function randomPauseMs(minMs, maxMs, random = Math.random) {
    const lo = Math.max(0, Math.floor(minMs));
    const hi = Math.max(lo, Math.floor(maxMs));
    const r = random();
    const clamped = Number.isFinite(r) ? Math.min(1, Math.max(0, r)) : 0.5;
    return lo + Math.floor(clamped * (hi - lo + 1));
  }
  async function cdpClickAt(target, x, y, holdMs = 80, requestId) {
    await debuggerSendCommand(target, "Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
      type: "mousePressed",
      x,
      y,
      button: "left",
      buttons: 1,
      clickCount: 1
    });
    try {
      if (requestId !== void 0) {
        await waitWhileNotAborted(holdMs, requestId);
      } else {
        await new Promise((resolve) => setTimeout(resolve, holdMs));
      }
    } catch (error) {
      await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: -1,
        y: -1,
        button: "left",
        buttons: 1
      }).catch(() => void 0);
      await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
        type: "mouseReleased",
        x: -1,
        y: -1,
        button: "left",
        buttons: 0,
        clickCount: 1
      }).catch(() => void 0);
      throw error;
    }
    await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x,
      y,
      button: "left",
      buttons: 0,
      clickCount: 1
    });
  }

  // src/shared/timeouts.ts
  var SUBMIT_VERIFY_BUDGET_MS = 4 * 3e4;
  var MEDIA_WAIT_IMAGE_MS = 18e4;
  var MEDIA_WAIT_VIDEO_MS = 42e4;
  var VIDEO_TILE_RECOVERY_STEP_MS = 15e3;
  var VIDEO_TILE_MAX_CANDIDATES = 4;
  var PREFLIGHT_SYNC_BUDGET_MS = 12e4;
  var GENERATE_WORKER_BUDGET_MS = PREFLIGHT_SYNC_BUDGET_MS + SUBMIT_VERIFY_BUDGET_MS + MEDIA_WAIT_VIDEO_MS + VIDEO_TILE_RECOVERY_STEP_MS * VIDEO_TILE_MAX_CANDIDATES;
  var GENERATE_BRIDGE_CEILING_MS = GENERATE_WORKER_BUDGET_MS + 12e4;
  var DOWNLOAD_RESOLVE_BUDGET_MS = 9e4;
  var DOWNLOAD_TRANSFER_BUDGET_MS = 18e4;
  var DOWNLOAD_BRIDGE_CEILING_MS = DOWNLOAD_RESOLVE_BUDGET_MS + DOWNLOAD_TRANSFER_BUDGET_MS + 6e4;

  // src/background/swConstants.ts
  var AISANDBOX_BASE = "https://aisandbox-pa.googleapis.com/v1";
  var FX_API_BASE = "https://labs.google/fx/api";
  var TOKEN_TTL_MS = 50 * 60 * 1e3;
  var REQUEST_TIMEOUT_MS = 6e4;
  var SYNC_WRITE_TIMEOUT_MS = 1e4;
  var DOWNLOAD_TIMEOUT_MS = DOWNLOAD_TRANSFER_BUDGET_MS;
  var FLOW_SITEKEY = "6LdsFiUsAAAAAIjVDZcuLhaHiDn5nnHVXVRQGeMV";
  var PROXY_FETCH_ALLOWED_HOSTS = /* @__PURE__ */ new Set([
    "gateway.thangterter.online",
    "api.openai.com",
    "generativelanguage.googleapis.com"
  ]);
  var VIDEO_KINDS = /* @__PURE__ */ new Set([
    "i2v",
    "t2v",
    "extend",
    "interpolation",
    "reference",
    "upscale"
  ]);
  function isVideoKind(kind) {
    return VIDEO_KINDS.has(kind);
  }

  // src/background/swHelpers.ts
  function bridgeError(code, message, retryable) {
    const error = new Error(message);
    error.code = code;
    error.retryable = retryable;
    return error;
  }
  function projectIdFromUrl(url) {
    const match = url.match(/\/project\/([0-9a-f-]{36})/i);
    return match?.[1] ?? void 0;
  }
  function flowProjectUrlForTab(tabUrl, projectId) {
    const page = new URL(tabUrl);
    if (page.protocol !== "https:" || page.hostname !== "flow.google.com" || page.port || page.username || page.password) {
      throw bridgeError("FLOW_ACCOUNT_UNVERIFIED", "An active Google Flow account tab is required.", false);
    }
    const validId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(projectId);
    if (!validId) throw bridgeError("INVALID_PROJECT", "A valid project ID is required.", false);
    if (/^\/404(?:\/|$)/.test(page.pathname)) {
      throw bridgeError("FLOW_ACCOUNT_UNVERIFIED", "Flow is on a 404 page; account identity cannot be trusted.", false);
    }
    const slot = page.pathname.match(/^\/u\/(\d+)(?:\/|$)/)?.[1];
    return `https://flow.google.com/${slot === void 0 ? "" : `u/${slot}/`}project/${projectId}`;
  }
  function isFlowUrl(url) {
    return url.includes("labs.google/fx") || /^https:\/\/(www\.)?flow\.google\.com\//.test(url);
  }
  function isTargetProjectUrl(url, projectId, expectedAccountSlot) {
    if (!url || !projectId) return false;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" || parsed.hostname !== "flow.google.com" || parsed.port || parsed.username || parsed.password) {
        return false;
      }
      if (/^\/404(?:\/|$)/.test(parsed.pathname)) return false;
      const actualSlot = parsed.pathname.match(/^\/u\/(\d+)(?:\/|$)/)?.[1];
      if (expectedAccountSlot !== void 0 && actualSlot !== expectedAccountSlot) {
        return false;
      }
      const projectPathMatch = parsed.pathname.match(/^(?:\/u\/\d+)?\/project\/([^/]+)(?:\/|$)/i);
      if (projectPathMatch) {
        return projectPathMatch[1].toLowerCase() === projectId.toLowerCase();
      }
      if (!/^(?:\/u\/\d+)?\/?$/.test(parsed.pathname)) {
        return false;
      }
      return parsed.searchParams.get("projectId")?.toLowerCase() === projectId.toLowerCase();
    } catch {
      return false;
    }
  }
  function isUntrustedTabSender(sender, runtimeId) {
    if (!sender?.tab) return false;
    const senderUrl = sender.url ?? sender.tab.url ?? "";
    if (!senderUrl.startsWith("chrome-extension://")) return true;
    if (runtimeId) {
      return !senderUrl.startsWith(`chrome-extension://${runtimeId}/`);
    }
    return false;
  }
  function focusTelemetryAction(type) {
    if (type.startsWith("FLOWGRAPH_SYNC_")) {
      return `sync:${type.replace(/^FLOWGRAPH_SYNC_/, "").toLowerCase()}`;
    }
    return type.replace(/^FLOWGRAPH_/, "").toLowerCase().replaceAll("_", ":");
  }

  // src/background/handlers/mediaDownload.ts
  var deps;
  function configureMediaDownloadDeps(nextDeps) {
    deps = nextDeps;
  }
  async function downloadMedia(payload) {
    const { findFlowTab: findFlowTab2, resolveVideoUrlViaDebugger: resolveVideoUrlViaDebugger2, resolveMediaUrl: resolveMediaUrl2, flowBatch: flowBatch2 } = deps;
    const hasControlChars = (value) => {
      for (let i = 0; i < value.length; i += 1) {
        const code = value.charCodeAt(i);
        if (code <= 31 || code >= 127 && code <= 159) return true;
      }
      return false;
    };
    const isAllowedDownloadHost = (host) => host === "flow-content.google" || host === "flow.google.com" || host === "labs.google" || host === "googleusercontent.com" || host.endsWith(".googleusercontent.com") || host === "googleapis.com" || host.endsWith(".googleapis.com") || host === "gstatic.com" || host.endsWith(".gstatic.com");
    const isAllowedDownloadUrl = (rawUrl) => {
      const candidate = rawUrl.trim();
      if (!candidate || hasControlChars(candidate)) return false;
      if (candidate.startsWith("blob:")) {
        if (/\s/.test(candidate)) return false;
        try {
          const inner = new URL(candidate.slice(5));
          return (inner.protocol === "https:" || inner.protocol === "chrome-extension:") && !inner.username && !inner.password;
        } catch {
          return false;
        }
      }
      if (candidate.startsWith("data:")) {
        return /^data:(?:image\/(?:png|jpeg|jpg|webp|gif|avif)|video\/(?:mp4|webm));base64,[A-Za-z0-9+/=]+$/i.test(candidate);
      }
      try {
        const parsed = new URL(candidate);
        return parsed.protocol === "https:" && !parsed.username && !parsed.password && !parsed.port && isAllowedDownloadHost(parsed.hostname.toLowerCase());
      } catch {
        return false;
      }
    };
    const sanitizeDownloadBaseName = (rawName) => {
      if (typeof rawName !== "string") return "";
      const leaf = rawName.replace(/[\\/]/g, "/").split("/").pop() ?? "";
      let noCtrl = "";
      for (let i = 0; i < leaf.length; i += 1) {
        const code = leaf.charCodeAt(i);
        if (code > 31 && (code < 127 || code > 159)) noCtrl += leaf[i];
      }
      const clean = noCtrl.replace(/[<>:"/\\|?*]/g, "_").replace(/^\.+/, "").trim().slice(0, 120);
      return clean === "." || clean === ".." ? "" : clean;
    };
    let url = payload.url;
    if (!url) {
      try {
        const current = await findFlowTab2(payload.projectId);
        if (!current?.id || projectIdFromUrl(current.url ?? "") !== payload.projectId) {
          return { ok: false, error: "Download requires the exact Google Flow project tab." };
        }
        if (payload.mediaType === "VIDEO") {
          const receipt = await timeoutable(
            resolveVideoUrlViaDebugger2(current.id, current.url, payload.mediaId, true),
            DOWNLOAD_TIMEOUT_MS
          );
          if (!receipt.startsWith("download-id:")) {
            return { ok: false, error: "Provider did not return an original video download receipt." };
          }
          const downloadId = Number(receipt.slice("download-id:".length));
          if (!Number.isSafeInteger(downloadId)) {
            return { ok: false, error: "Invalid exact-video download identifier." };
          }
          const [saved] = await chrome.downloads.search({ id: downloadId });
          if (saved?.state !== "complete" || saved.mime !== "video/mp4") {
            return { ok: false, error: "Exact Flow video download was not verified." };
          }
          return { ok: true, downloadId, filename: saved.filename };
        }
        if (payload.mediaType === "IMAGE") {
          const status = await flowBatch2.pollFlowBatchMediaStatus({
            mediaId: payload.mediaId,
            projectId: payload.projectId,
            mediaType: "IMAGE"
          }, "IMAGE");
          const media = status?.media;
          if (status?.status !== "SUCCESSFUL" || media?.mediaId !== payload.mediaId || media.projectId !== payload.projectId || media.type !== "IMAGE" || !media.previewUrl) {
            return { ok: false, error: "Exact Flow image source is not ready for download." };
          }
          const source = new URL(media.previewUrl);
          if (source.origin !== "https://flow-content.google" || source.username || source.password || source.pathname !== `/image/${payload.mediaId}`) {
            return { ok: false, error: "Image download source did not match the requested provider image." };
          }
          const latest = await findFlowTab2(payload.projectId);
          if (latest?.id !== current.id || projectIdFromUrl(latest?.url ?? "") !== payload.projectId) {
            return { ok: false, error: "Image download project changed during source lookup." };
          }
          url = media.previewUrl;
        } else {
          url = await resolveMediaUrl2(payload.mediaId, payload.mediaType, payload.projectId);
        }
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : String(error) };
      }
    }
    if (!isAllowedDownloadUrl(url)) {
      return { ok: false, error: "Blocked untrusted or non-HTTPS media download URL." };
    }
    const safeBaseName = sanitizeDownloadBaseName(payload.fileName);
    const isVideo = payload.mediaType === "VIDEO" || /video|\.mp4/i.test(url);
    const filename = safeBaseName ? `${safeBaseName}.${isVideo ? "mp4" : "jpg"}` : void 0;
    return timeoutable(
      (async () => {
        const downloadId = await chrome.downloads.download({
          url: url.trim(),
          filename,
          saveAs: false,
          conflictAction: "uniquify"
        });
        const deadline = Date.now() + DOWNLOAD_TIMEOUT_MS;
        for (; ; ) {
          const [item] = await chrome.downloads.search({ id: downloadId });
          if (item?.state === "complete") {
            return { ok: true, downloadId, filename: item.filename };
          }
          if (item?.state === "interrupted") {
            return { ok: false, downloadId, error: item.error ?? "Download interrupted" };
          }
          if (Date.now() > deadline) {
            return { ok: false, downloadId, error: "Download did not finish in time" };
          }
          await new Promise((r) => setTimeout(r, 500));
        }
      })(),
      DOWNLOAD_TIMEOUT_MS
    );
  }

  // src/background/handlers/proxyFetch.ts
  var MAX_PROXY_RESPONSE_BYTES = 8 * 1024 * 1024;
  var PROXY_TIMEOUT_MS = 18e4;
  var ALLOWED_METHODS = /* @__PURE__ */ new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]);
  var BLOCKED_REQUEST_HEADERS = /* @__PURE__ */ new Set(["cookie", "host", "origin", "referer"]);
  var REDIRECT_SENSITIVE_HEADERS = /* @__PURE__ */ new Set([
    "authorization",
    "proxy-authorization",
    "x-api-key",
    "x-goog-api-key",
    "api-key",
    "x-auth-token"
  ]);
  function isLoopbackHost(rawHostname) {
    const host = rawHostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1" || host.endsWith(".localhost");
  }
  function isLoopbackOrPrivateHost(rawHostname) {
    const host = rawHostname.toLowerCase();
    if (isLoopbackHost(host) || host === "0.0.0.0") return true;
    if (/^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^169\.254\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    const bareIpv6 = host.replace(/^\[|\]$/g, "");
    if (bareIpv6 === "::1" || bareIpv6 === "::" || /^f[cd][0-9a-f]{2}:/i.test(bareIpv6) || /^fe[89ab][0-9a-f]:/i.test(bareIpv6) || /^::ffff:(?:127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(?:1[6-9]|2\d|3[01])\.)/i.test(bareIpv6) || /^::ffff:(?:7f[0-9a-f]{2}:|0a[0-9a-f]{2}:|c0a8:|a9fe:|ac1[0-9a-f]:)/i.test(bareIpv6)) {
      return true;
    }
    return false;
  }
  async function defaultHasOriginPermission(originPattern) {
    if (typeof chrome === "undefined" || !chrome.permissions?.contains) return false;
    try {
      return Boolean(await chrome.permissions.contains({ origins: [originPattern] }));
    } catch {
      return false;
    }
  }
  async function validateProxyTarget(rawUrl, base, hasOriginPermission = defaultHasOriginPermission) {
    let parsed;
    try {
      parsed = base ? new URL(rawUrl, base) : new URL(rawUrl);
    } catch {
      return { ok: false, code: "INVALID_INPUT", message: "Proxy fetch URL is invalid." };
    }
    if (parsed.username || parsed.password) {
      return { ok: false, code: "FORBIDDEN", message: "Proxy fetch blocked: embedded URL credentials are not allowed." };
    }
    const host = parsed.hostname.toLowerCase();
    const isLocal = isLoopbackHost(host);
    if (isLocal) {
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return { ok: false, code: "FORBIDDEN", message: `Proxy fetch blocked for unsupported scheme: ${parsed.protocol}` };
      }
      return { ok: true, url: parsed };
    }
    if (parsed.protocol !== "https:") {
      return { ok: false, code: "FORBIDDEN", message: `Proxy fetch blocked for insecure remote scheme: ${parsed.protocol}` };
    }
    const allowlisted = PROXY_FETCH_ALLOWED_HOSTS.has(host);
    const permitted = allowlisted || await hasOriginPermission(`${parsed.origin}/*`);
    if (!permitted) {
      return { ok: false, code: "FORBIDDEN", message: `Proxy fetch blocked for non-allowlisted host: ${parsed.hostname}` };
    }
    return { ok: true, url: parsed };
  }
  async function handleProxyFetch(requestId, rawPayload, deps3 = {}) {
    const payload = rawPayload;
    if (!payload || typeof payload.url !== "string" || !payload.url.trim()) {
      return makeError(requestId, "INVALID_INPUT", "Proxy fetch URL is required.", false);
    }
    const fetchFn = deps3.fetchFn ?? fetch;
    const hasOriginPermission = deps3.hasOriginPermission ?? defaultHasOriginPermission;
    const initialCheck = await validateProxyTarget(payload.url.trim(), void 0, hasOriginPermission);
    if (!initialCheck.ok) {
      return makeError(requestId, initialCheck.code, initialCheck.message, false);
    }
    const method = typeof payload.method === "string" && payload.method.trim() ? payload.method.trim().toUpperCase() : "GET";
    if (!ALLOWED_METHODS.has(method)) {
      return makeError(requestId, "INVALID_INPUT", `Unsupported HTTP method: ${method}`, false);
    }
    const cleanHeaders = {};
    if (payload.headers && typeof payload.headers === "object") {
      for (const [k, v] of Object.entries(payload.headers)) {
        if (BLOCKED_REQUEST_HEADERS.has(k.toLowerCase())) continue;
        if (typeof v === "string") cleanHeaders[k] = v;
      }
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);
    try {
      let currentUrl = initialCheck.url;
      let currentMethod = method;
      let currentHeaders = cleanHeaders;
      let currentBody = currentMethod === "GET" || currentMethod === "HEAD" ? void 0 : payload.body;
      let response;
      for (let hop = 0; hop <= 2; hop += 1) {
        response = await fetchFn(currentUrl.toString(), {
          method: currentMethod,
          headers: currentHeaders,
          body: currentBody,
          credentials: "omit",
          redirect: "manual",
          signal: controller.signal
        });
        if (response.type === "opaqueredirect") {
          return makeError(requestId, "FORBIDDEN", "Proxy fetch blocked opaque redirect.", false);
        }
        if (response.status >= 300 && response.status < 400) {
          const location2 = response.headers.get("location");
          if (!location2 || hop === 2) {
            return makeError(requestId, "FORBIDDEN", "Proxy fetch blocked unsafe or excessive redirect.", false);
          }
          let redirectCandidate;
          try {
            redirectCandidate = new URL(location2, currentUrl);
          } catch {
            return makeError(requestId, "INVALID_INPUT", "Proxy fetch URL is invalid.", false);
          }
          if (!isLoopbackHost(currentUrl.hostname) && isLoopbackOrPrivateHost(redirectCandidate.hostname)) {
            return makeError(
              requestId,
              "FORBIDDEN",
              "Proxy fetch blocked redirect from remote host to loopback or private target.",
              false
            );
          }
          const nextCheck = await validateProxyTarget(location2, currentUrl, hasOriginPermission);
          if (!nextCheck.ok) {
            return makeError(requestId, nextCheck.code, nextCheck.message, false);
          }
          if (nextCheck.url.origin !== currentUrl.origin) {
            const stripped = {};
            for (const [k, v] of Object.entries(currentHeaders)) {
              if (REDIRECT_SENSITIVE_HEADERS.has(k.toLowerCase())) continue;
              stripped[k] = v;
            }
            currentHeaders = stripped;
          }
          if ((response.status === 301 || response.status === 302 || response.status === 303) && currentMethod !== "GET" && currentMethod !== "HEAD") {
            currentMethod = "GET";
            currentBody = void 0;
          }
          currentUrl = nextCheck.url;
          continue;
        }
        break;
      }
      if (!response) {
        return makeError(requestId, "PROXY_FAILED", "Proxy fetch did not produce a response.", false);
      }
      let text = "";
      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let totalBytes = 0;
        const parts = [];
        for (; ; ) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            totalBytes += value.byteLength;
            if (totalBytes > MAX_PROXY_RESPONSE_BYTES) {
              await reader.cancel().catch(() => {
              });
              return makeError(requestId, "RESPONSE_TOO_LARGE", "Proxy response exceeded 8MB limit.", false);
            }
            parts.push(decoder.decode(value, { stream: true }));
          }
        }
        parts.push(decoder.decode());
        text = parts.join("");
      } else {
        text = await response.text();
        if (text.length > MAX_PROXY_RESPONSE_BYTES) {
          return makeError(requestId, "RESPONSE_TOO_LARGE", "Proxy response exceeded 8MB limit.", false);
        }
      }
      return makeResponse(requestId, {
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
        text
      });
    } finally {
      clearTimeout(timer);
    }
  }

  // src/background/flowMainWorldBlobCapture.ts
  async function installStitchBlobCaptureHook(tabId, slotName, mode, expectedId) {
    const installed = await chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      args: [slotName, mode, expectedId],
      func: (slot, captureMode, id) => {
        if (captureMode === "gallery") {
          if (!location.pathname.includes("/project/" + id) || location.pathname.includes("/edit/")) return false;
        } else {
          if (!location.pathname.endsWith("/edit/" + id)) return false;
        }
        const host = window;
        if (host.__fgGalleryStitchCapture || host.__fgStitchCapture || host.__fgImageUpscaleCapture) return false;
        const state = {
          ...captureMode === "gallery" ? { pid: id } : { id },
          original: URL.createObjectURL,
          originalRevoke: URL.revokeObjectURL,
          originalAnchorClick: HTMLAnchorElement.prototype.click,
          onAnchorClick: () => void 0,
          blobs: [],
          pending: [],
          urls: /* @__PURE__ */ new Set(),
          restore: () => void 0
        };
        const capture = (blob) => {
          if (blob.size >= 1e3 && blob.size <= 128 * 1024 * 1024 && !state.blobs.includes(blob)) {
            state.blobs.push(blob);
          }
        };
        const captureUrl = (href) => {
          if (!href.startsWith("blob:https://flow.google.com/") || state.urls.has(href)) return;
          state.urls.add(href);
          const pending = fetch(href).then((res) => {
            if (!res.ok) throw new Error("blob response");
            return res.blob();
          }).then(capture).catch(() => void 0);
          state.pending.push(pending);
        };
        const onAnchorClick = (ev) => {
          const anchor = ev.target?.closest?.("a[download]");
          if (anchor instanceof HTMLAnchorElement && anchor.href.startsWith("blob:https://flow.google.com/")) {
            captureUrl(anchor.href);
            ev.preventDefault();
            ev.stopImmediatePropagation();
          }
        };
        state.onAnchorClick = onAnchorClick;
        state.restore = () => {
          if (host[slot] !== state) return;
          window.clearTimeout(state.timer);
          URL.createObjectURL = state.original;
          URL.revokeObjectURL = state.originalRevoke;
          HTMLAnchorElement.prototype.click = state.originalAnchorClick;
          document.removeEventListener("click", state.onAnchorClick, true);
          delete host[slot];
        };
        host[slot] = state;
        try {
          state.timer = window.setTimeout(state.restore, 18e4);
          URL.createObjectURL = function(object) {
            const url = state.original.call(URL, object);
            if (object instanceof Blob) {
              capture(object);
              state.urls.add(url);
            }
            return url;
          };
          URL.revokeObjectURL = function(url) {
            captureUrl(url);
            return state.originalRevoke.call(URL, url);
          };
          HTMLAnchorElement.prototype.click = function() {
            if (this.download && this.href.startsWith("blob:")) {
              captureUrl(this.href);
              return;
            }
            return state.originalAnchorClick.call(this);
          };
          document.addEventListener("click", onAnchorClick, true);
          return true;
        } catch {
          state.restore();
          return false;
        }
      }
    }).catch(() => void 0);
    return installed?.[0]?.result === true;
  }
  async function cleanupStitchBlobCaptureHook(tabId, slotName) {
    await chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      args: [slotName],
      func: (slot) => {
        const host = window;
        host[slot]?.restore();
        return true;
      }
    }).catch(() => void 0);
  }
  async function installImageUpscaleCaptureHook(tabId, mediaId, projectPathname) {
    const installed = await chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      args: [mediaId, projectPathname],
      func: (id, projPath) => {
        if (!location.pathname.endsWith("/edit/" + id) && !(location.pathname.startsWith(projPath + "/edit/") && Boolean(document.querySelector('[data-media-id="' + id + '"]')))) return false;
        const host = window;
        if (host.__fgImageUpscaleCapture || host.__fgGalleryStitchCapture || host.__fgStitchCapture) return false;
        const state = {
          id,
          original: URL.createObjectURL,
          blobs: [],
          restore: () => void 0
        };
        state.restore = () => {
          if (host.__fgImageUpscaleCapture !== state) return;
          window.clearTimeout(state.timer);
          URL.createObjectURL = state.original;
          delete host.__fgImageUpscaleCapture;
        };
        host.__fgImageUpscaleCapture = state;
        try {
          state.timer = window.setTimeout(state.restore, 18e4);
          URL.createObjectURL = function(value) {
            if (value instanceof Blob && /^image\/(?:jpeg|png|webp)(?:;|$)/i.test(value.type) && value.size > 1024 && value.size < 64 * 1024 * 1024) {
              state.blobs.push(value);
            }
            return state.original.call(URL, value);
          };
          return true;
        } catch {
          state.restore();
          return false;
        }
      }
    }).catch(() => void 0);
    return installed?.[0]?.result === true;
  }
  async function cleanupImageUpscaleCaptureHook(tabId) {
    await chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      func: () => {
        const host = window;
        host.__fgImageUpscaleCapture?.restore();
        return true;
      }
    }).catch(() => void 0);
  }

  // src/background/flowImageCapture.ts
  var MAX_FLOW_IMAGE_CAPTURE_BYTES = 45e6;
  var MEDIA_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function detectRasterImageMime(bytes) {
    if (!bytes || bytes.byteLength < 12) return null;
    if (bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) {
      return "image/png";
    }
    if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) {
      return "image/jpeg";
    }
    if (bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80) {
      return "image/webp";
    }
    if (bytes[0] === 71 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 56 && (bytes[4] === 55 || bytes[4] === 57) && bytes[5] === 97) {
      return "image/gif";
    }
    if (bytes[4] === 102 && bytes[5] === 116 && bytes[6] === 121 && bytes[7] === 112) {
      const boxLen = Math.min(bytes.byteLength, 64);
      let ascii = "";
      for (let i = 8; i < boxLen; i += 1) {
        ascii += String.fromCharCode(bytes[i]);
      }
      if (ascii.includes("avif") || ascii.includes("avis")) {
        return "image/avif";
      }
    }
    return null;
  }
  function normalizeFlowAsbUrl(rawUrl, accountSlot) {
    const trimmed = String(rawUrl ?? "").trim();
    if (!trimmed) return "";
    if (/^\/u\/\d+\/asb\/.+/i.test(trimmed)) {
      return `https://flow.google.com${trimmed}`;
    }
    if (/^\/asb\/.+/i.test(trimmed)) {
      const prefix = accountSlot && /^\d+$/.test(accountSlot) ? `/u/${accountSlot}` : "";
      return `https://flow.google.com${prefix}${trimmed}`;
    }
    return trimmed;
  }
  function isAllowedFlowImageCaptureUrl(rawUrl, mediaId, options) {
    const trimmed = options?.provenanceVerified ? normalizeFlowAsbUrl(rawUrl) : String(rawUrl ?? "").trim();
    const cleanId = String(mediaId ?? "").trim();
    if (!trimmed || !MEDIA_UUID_RE.test(cleanId)) return false;
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      return false;
    }
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (host === "flow.google.com") {
      return /^(?:\/u\/\d+)?\/asb\/.+/i.test(parsed.pathname);
    }
    if (host === "flow-content.google") {
      if (options?.provenanceVerified) {
        return /^\/image\/[a-z0-9._=-]+$/i.test(parsed.pathname);
      }
      return new RegExp(`^/image/${cleanId}(?:=[a-z0-9_-]+)?$`, "i").test(parsed.pathname);
    }
    if (host === "lh3.googleusercontent.com" || host === "lh3.google.com" || host.endsWith(".googleusercontent.com") || host === "storage.googleapis.com") {
      return parsed.pathname.length > 1;
    }
    return false;
  }
  function shouldFetchImageInPageMainWorldFirst(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === "https:" && parsed.hostname.toLowerCase() === "flow.google.com";
    } catch {
      return false;
    }
  }
  function shouldIncludeFlowCredentials(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== "https:") return false;
      const host = parsed.hostname.toLowerCase();
      if (host === "flow.google.com") return true;
      if (host === "lh3.google.com") return /^\/rd-asb\/.+/i.test(parsed.pathname);
      return host.endsWith(".googleusercontent.com") && /^(?:\/u\/\d+)?\/asb\//i.test(parsed.pathname);
    } catch {
      return false;
    }
  }
  function collectAllowedFlowImageCandidates(urls, mediaId, options) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const raw of urls) {
      const trimmed = typeof raw === "string" ? raw.trim() : "";
      const candidate = options?.provenanceVerified ? normalizeFlowAsbUrl(trimmed, options.accountSlot) : trimmed;
      if (!candidate || seen.has(candidate)) continue;
      if (!isAllowedFlowImageCaptureUrl(candidate, mediaId, options)) continue;
      seen.add(candidate);
      out.push(candidate);
    }
    return out;
  }
  function bytesToValidatedImageDataUrl(bytes, maxBytes = MAX_FLOW_IMAGE_CAPTURE_BYTES) {
    if (!bytes || bytes.byteLength === 0 || bytes.byteLength > maxBytes) return null;
    const mimeType = detectRasterImageMime(bytes);
    if (!mimeType) return null;
    const chunks = [];
    for (let i = 0; i < bytes.byteLength; i += 32768) {
      chunks.push(String.fromCharCode(...bytes.subarray(i, i + 32768)));
    }
    return {
      mimeType,
      dataUrl: `data:${mimeType};base64,${btoa(chunks.join(""))}`
    };
  }
  function isReadyFlowImageUrl(rawUrl) {
    const trimmed = String(rawUrl ?? "").trim();
    if (!trimmed) return false;
    if (/^https:\/\/flow-content\.google\/image\/[^?]+$/i.test(trimmed)) return false;
    return /^https:\/\/flow\.google\.com\/(?:u\/\d+\/)?asb\/\S+/i.test(trimmed) || /^\/(?:u\/\d+\/)?asb\/\S+/i.test(trimmed) || /^https:\/\/flow-content\.google\/image\/[^\s?]+\?\S+/i.test(trimmed) || /^https:\/\/(?:[a-z0-9-]+\.googleusercontent\.com|lh3\.google\.com|storage\.googleapis\.com)\/\S+/i.test(trimmed);
  }
  function isSignedFlowContentImageUrl(rawUrl) {
    const trimmed = String(rawUrl ?? "").trim();
    return /^https:\/\/flow-content\.google\/image\/[^\s?]+\?\S+/i.test(trimmed);
  }
  function pickBestFlowImagePreviewUrl(...urls) {
    const ready = urls.map((u) => String(u ?? "").trim()).filter((u) => isReadyFlowImageUrl(u));
    if (ready.length === 0) return void 0;
    return ready.find((u) => isSignedFlowContentImageUrl(u)) ?? ready.find((u) => /^https:\/\/flow\.google\.com\/(?:u\/\d+\/)?asb\/\S+/i.test(u)) ?? ready[0];
  }
  function evaluateFlowImageReadiness(input) {
    const { dom, rpcPreviewUrl, as29sImageUrl } = input;
    const domSrcReady = isReadyFlowImageUrl(dom.src);
    const as29sReady = isReadyFlowImageUrl(as29sImageUrl);
    if (dom.mounted && dom.generating) {
      return { ready: false, reason: "dom-generating" };
    }
    if (dom.mounted) {
      if (dom.loaded && domSrcReady) {
        return {
          ready: true,
          previewUrl: pickBestFlowImagePreviewUrl(as29sImageUrl, dom.src, rpcPreviewUrl),
          reason: "dom-loaded"
        };
      }
      if (!domSrcReady) {
        return { ready: false, reason: "dom-no-image-src" };
      }
      if (as29sReady) {
        return {
          ready: true,
          previewUrl: pickBestFlowImagePreviewUrl(as29sImageUrl, dom.src, rpcPreviewUrl),
          reason: "as29s-and-dom-src"
        };
      }
      return { ready: false, reason: "dom-img-decoding" };
    }
    if (as29sReady) {
      return {
        ready: true,
        previewUrl: pickBestFlowImagePreviewUrl(as29sImageUrl, rpcPreviewUrl),
        reason: "as29s-ready"
      };
    }
    return { ready: false, reason: "pending" };
  }

  // src/shared/flowPayloads.ts
  function recaptchaContext(token) {
    return {
      token,
      applicationType: "RECAPTCHA_APPLICATION_TYPE_WEB"
    };
  }
  function clientContext(projectId, token, options = {}) {
    return {
      projectId,
      tool: options.tool ?? "PINHOLE",
      userPaygateTier: options.userPaygateTier ?? "PAYGATE_TIER_ONE",
      sessionId: options.sessionId ?? `;${Date.now()}`,
      recaptchaContext: recaptchaContext(token)
    };
  }
  function mediaGenerationContext(batchId) {
    return {
      batchId,
      audioFailurePreference: "AUDIO_FAILURE_PREFERENCE_UNSPECIFIED"
    };
  }
  var structuredPrompt = (prompt) => ({ parts: [{ text: prompt }] });
  function aspectCode(label) {
    if (!label) return void 0;
    const normalized = label.trim();
    const ratio = normalized.match(/\b\d{1,2}:\d{1,2}\b/)?.[0];
    if (ratio) {
      const byRatio = {
        "16:9": "LANDSCAPE",
        "9:16": "PORTRAIT",
        "1:1": "SQUARE",
        "3:4": "PORTRAIT_3_4",
        "4:3": "LANDSCAPE_4_3"
      };
      const code = byRatio[ratio];
      if (code) return code;
    }
    const map = {
      "16:9 (Landscape)": "LANDSCAPE",
      "9:16 (Portrait)": "PORTRAIT",
      "1:1 (Square)": "SQUARE",
      "3:4 (Portrait)": "PORTRAIT_3_4",
      "4:3 (Landscape)": "LANDSCAPE_4_3"
    };
    const passthrough = normalized.replace("VIDEO_ASPECT_RATIO_", "").replace("IMAGE_ASPECT_RATIO_", "");
    const known = /* @__PURE__ */ new Set(["LANDSCAPE", "PORTRAIT", "SQUARE", "PORTRAIT_3_4", "LANDSCAPE_4_3"]);
    return map[normalized] && known.has(map[normalized]) ? map[normalized] : known.has(passthrough) ? passthrough : void 0;
  }
  function aspectVideo(ratio) {
    const code = aspectCode(ratio) ?? "LANDSCAPE";
    return `VIDEO_ASPECT_RATIO_${code}`;
  }
  function aspectImage(ratio) {
    const code = aspectCode(ratio) ?? "LANDSCAPE";
    return `IMAGE_ASPECT_RATIO_${code}`;
  }
  function buildT2iRequest(payload, context2, batchId) {
    const ctx = context2;
    return {
      clientContext: ctx,
      mediaGenerationContext: { batchId },
      useNewMedia: true,
      requests: [{
        clientContext: ctx,
        imageModelName: payload.modelKey,
        imageAspectRatio: aspectImage(payload.aspectRatio),
        structuredPrompt: structuredPrompt(payload.prompt ?? ""),
        seed: payload.seed ?? Math.floor(Math.random() * 1e5),
        imageInputs: []
      }]
    };
  }
  function buildI2vRequest(payload, context2, batchId) {
    return {
      mediaGenerationContext: mediaGenerationContext(batchId),
      clientContext: context2,
      useV2ModelConfig: true,
      requests: [{
        aspectRatio: aspectVideo(payload.aspectRatio),
        textInput: { structuredPrompt: structuredPrompt(payload.prompt ?? "") },
        startImage: { mediaId: payload.startImage.mediaId },
        videoModelKey: payload.modelKey,
        seed: payload.seed ?? Math.floor(Math.random() * 1e5),
        metadata: {}
      }]
    };
  }
  function buildT2vRequest(payload, context2, batchId) {
    return {
      mediaGenerationContext: mediaGenerationContext(batchId),
      clientContext: context2,
      useV2ModelConfig: true,
      requests: [{
        aspectRatio: aspectVideo(payload.aspectRatio),
        textInput: { structuredPrompt: structuredPrompt(payload.prompt ?? "") },
        videoModelKey: payload.modelKey,
        seed: payload.seed ?? Math.floor(Math.random() * 1e5),
        metadata: {}
      }]
    };
  }
  function buildExtendRequest(payload, context2, batchId) {
    return {
      mediaGenerationContext: mediaGenerationContext(batchId),
      clientContext: context2,
      useV2ModelConfig: true,
      requests: [{
        aspectRatio: aspectVideo(payload.aspectRatio),
        textInput: { structuredPrompt: structuredPrompt(payload.prompt ?? "") },
        videoInput: { mediaId: payload.videoInput.mediaId },
        videoModelKey: payload.modelKey,
        seed: payload.seed ?? Math.floor(Math.random() * 1e5),
        metadata: {}
      }]
    };
  }
  function buildUpsampleRequest(payload, context2, batchId) {
    return {
      mediaGenerationContext: mediaGenerationContext(batchId),
      clientContext: context2,
      useV2ModelConfig: true,
      requests: [{
        aspectRatio: aspectVideo(payload.aspectRatio),
        videoInput: { mediaId: payload.videoInput.mediaId },
        videoModelKey: payload.modelKey,
        metadata: {}
      }]
    };
  }
  function buildInterpolationRequest(payload, context2, batchId) {
    return {
      mediaGenerationContext: mediaGenerationContext(batchId),
      clientContext: context2,
      useV2ModelConfig: true,
      requests: [{
        aspectRatio: aspectVideo(payload.aspectRatio),
        textInput: { structuredPrompt: structuredPrompt(payload.prompt ?? "") },
        startImage: { mediaId: payload.startImage.mediaId },
        endImage: { mediaId: payload.endImage.mediaId },
        videoModelKey: payload.modelKey,
        seed: payload.seed ?? Math.floor(Math.random() * 1e5),
        metadata: {}
      }]
    };
  }
  function buildReferenceRequest(payload, context2, batchId) {
    return {
      mediaGenerationContext: mediaGenerationContext(batchId),
      clientContext: context2,
      useV2ModelConfig: true,
      requests: [{
        aspectRatio: aspectVideo(payload.aspectRatio),
        textInput: { structuredPrompt: structuredPrompt(payload.prompt ?? "") },
        referenceImages: payload.imageRefs.map((ref) => ({ mediaId: ref.mediaId, imageUsageType: ref.imageUsageType ?? "IMAGE_USAGE_TYPE_ASSET" })),
        videoModelKey: payload.modelKey,
        seed: payload.seed ?? Math.floor(Math.random() * 1e5),
        metadata: {}
      }]
    };
  }
  function buildCancelRequest(mediaId) {
    return { mediaId };
  }
  function buildCreateProjectRequest(title) {
    return { json: { projectTitle: title, toolName: "PINHOLE" } };
  }

  // src/background/flowCreditsRpc.ts
  function extractRpcJsonPayload(rawText, rpcId) {
    const cleaned = String(rawText ?? "").replace(/^\)\]\}'\s*/, "");
    if (!cleaned.trim()) return null;
    const visit = (node) => {
      if (!Array.isArray(node)) return null;
      if (node[0] === "wrb.fr" && node[1] === rpcId && typeof node[2] === "string") {
        return node[2];
      }
      for (const child of node) {
        const found = visit(child);
        if (found !== null) return found;
      }
      return null;
    };
    for (const line of cleaned.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("[")) continue;
      try {
        const parsed = JSON.parse(trimmed);
        const hit = visit(parsed);
        if (hit !== null) return hit;
      } catch {
      }
    }
    return null;
  }
  function parseFlowCreditsBatchexecuteResponse(rawText) {
    const innerJson = extractRpcJsonPayload(rawText, "nzlxg");
    if (!innerJson) return null;
    try {
      const inner = JSON.parse(innerJson);
      if (!Array.isArray(inner)) return null;
      const rawBalance = typeof inner[0] === "number" ? inner[0] : typeof inner[5] === "number" ? inner[5] : NaN;
      if (!Number.isFinite(rawBalance) || rawBalance < 0) return null;
      const resetEpochSec = Array.isArray(inner[6]) && typeof inner[6][0] === "number" ? inner[6][0] : void 0;
      const resetAt = resetEpochSec !== void 0 && Number.isFinite(resetEpochSec) && resetEpochSec > 1e9 ? new Date(resetEpochSec * 1e3).toISOString() : void 0;
      return {
        credits: Math.floor(rawBalance),
        resetAt
      };
    } catch {
      return null;
    }
  }

  // src/background/swSessionExpiry.ts
  var SESSION_RECHECK_DELAY_MS = 1500;
  function sessionExpiryVerdict(input) {
    if (input.discarded || input.tabStatus !== "complete") return "CHECKING";
    return input.confirmations >= 2 ? "SESSION_EXPIRED" : "RECHECK";
  }

  // src/background/swSession.ts
  var flowLibraryTabIds = /* @__PURE__ */ new Set();
  var BRIDGE_PING_TIMEOUT_MS = 2e3;
  var SESSION_NEGATIVE_TTL_MS = 5 * 60 * 1e3;
  var FlowSessionBridge = class {
    session = null;
    activeProjectId = null;
    readyTabs = /* @__PURE__ */ new Set();
    ensuringTabs = /* @__PURE__ */ new Map();
    tabListenersBound = false;
    sessionDeadUntil = 0;
    sessionDeadMessage = "";
    sessionFresh() {
      return this.session !== null && Date.now() - this.session.obtainedAt < TOKEN_TTL_MS;
    }
    clearSession() {
      this.session = null;
      this.sessionDeadUntil = 0;
    }
    /** Forget cached bridge readiness for a tab (navigation, reload, removal). */
    invalidateFlowTab(tabId) {
      this.readyTabs.delete(tabId);
    }
    bindTabListeners() {
      if (this.tabListenersBound || typeof chrome === "undefined") return;
      this.tabListenersBound = true;
      chrome.tabs?.onUpdated?.addListener?.((tabId, info) => {
        if (info.status === "loading" || info.url !== void 0 || info.discarded) this.invalidateFlowTab(tabId);
      });
      chrome.tabs?.onRemoved?.addListener?.((tabId) => this.invalidateFlowTab(tabId));
    }
    async fetchSessionDirect() {
      try {
        const response = await timeoutable(
          fetch(`${FX_API_BASE}/auth/session`, { method: "GET", credentials: "include" }),
          REQUEST_TIMEOUT_MS
        );
        if (!response.ok) return { ok: false, message: `Session fetch failed: HTTP ${response.status}` };
        const data = await response.json();
        if (!data.access_token) return { ok: false, message: "Session response missing access_token" };
        return {
          ok: true,
          token: data.access_token,
          user: { name: data.user?.name, email: data.user?.email },
          expiresAt: data.expires
        };
      } catch (error) {
        return { ok: false, message: error instanceof Error ? error.message : "Direct session fetch failed" };
      }
    }
    async ensureSession() {
      if (this.sessionFresh()) return this.session;
      if (Date.now() < this.sessionDeadUntil) {
        throw bridgeError("AUTH_EXPIRED", this.sessionDeadMessage || "Flow session is unavailable.", true);
      }
      const tab = await this.findFlowTab();
      if (!tab || tab.id === void 0) {
        throw bridgeError("NO_FLOW_TAB", "Google Flow tab required. Open flow.google.com to authorize session.", true);
      }
      let reply = null;
      try {
        reply = await timeoutable(chrome.tabs.sendMessage(tab.id, { type: "GET_FX_SESSION" }), REQUEST_TIMEOUT_MS);
      } catch {
        reply = null;
      }
      if ((!reply?.ok || !reply.token) && !isFlowGoogleOrigin(tab.url)) {
        reply = await this.fetchSessionDirect();
      }
      if (!reply?.ok || !reply.token) {
        this.sessionDeadUntil = Date.now() + SESSION_NEGATIVE_TTL_MS;
        this.sessionDeadMessage = reply?.message ?? "Flow session could not be refreshed from the active Google Flow tab.";
        throw bridgeError("AUTH_EXPIRED", this.sessionDeadMessage, true);
      }
      this.sessionDeadUntil = 0;
      this.session = {
        accessToken: reply.token,
        user: reply.user,
        expiresAt: reply.expiresAt ?? "",
        obtainedAt: Date.now()
      };
      return this.session;
    }
    bearerHeaders() {
      return {
        Authorization: `Bearer ${this.session.accessToken}`,
        "Content-Type": "application/json",
        Origin: "https://labs.google"
      };
    }
    async ensureFlowContentScript(tabId) {
      this.bindTabListeners();
      if (this.readyTabs.has(tabId)) return;
      const pending = this.ensuringTabs.get(tabId);
      if (pending) return pending;
      const work = this.injectFlowContentScriptIfNeeded(tabId).then(() => {
        this.readyTabs.add(tabId);
      }).finally(() => {
        this.ensuringTabs.delete(tabId);
      });
      this.ensuringTabs.set(tabId, work);
      return work;
    }
    async injectFlowContentScriptIfNeeded(tabId) {
      const bridgeReady = async () => {
        try {
          const ping = await timeoutable(
            chrome.tabs.sendMessage(tabId, { type: "FLOWGRAPH_PING_FLOW" }),
            BRIDGE_PING_TIMEOUT_MS
          );
          return Boolean(ping?.ok);
        } catch {
          return false;
        }
      };
      if (await bridgeReady()) return;
      let injectionError = "";
      for (let injectAttempt = 0; injectAttempt < 3; injectAttempt += 1) {
        try {
          await chrome.scripting.executeScript({
            target: { tabId },
            files: ["content/flow-content-script.js"]
          });
          injectionError = "";
        } catch (error) {
          injectionError = error instanceof Error ? error.message : String(error);
        }
        for (let attempt = 0; attempt < 10; attempt += 1) {
          if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 200));
          if (await bridgeReady()) return;
        }
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
      throw bridgeError(
        "BRIDGE_UNAVAILABLE",
        `Flow content bridge did not become ready after injection${injectionError ? `: ${injectionError}` : "."}`,
        true
      );
    }
    async findFlowTab(expectedProjectId) {
      const tabs = await chrome.tabs.query({});
      const candidates = tabs.filter(
        (tab) => tab.id !== void 0 && !flowLibraryTabIds.has(tab.id) && isFlowUrl(tab.url ?? "")
      );
      if (candidates.length === 0) return null;
      const activeProjectId = this.activeProjectId;
      const score = (tab) => {
        const projectId = projectIdFromUrl(tab.url ?? "");
        if (expectedProjectId && projectId === expectedProjectId) return 2e3;
        if (tab.active) return 1500;
        if (activeProjectId && projectId === activeProjectId) return 1e3;
        if (projectId) return 250;
        return 0;
      };
      const chosenTab = candidates.sort(
        (a, b) => score(b) - score(a) || (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0)
      )[0] ?? null;
      if (chosenTab && chosenTab.id !== void 0) {
        if (chosenTab.autoDiscardable !== false) {
          void Promise.resolve(chrome.tabs.update?.(chosenTab.id, { autoDiscardable: false })).catch(() => void 0);
        }
        await this.ensureFlowContentScript(chosenTab.id).catch(() => void 0);
      }
      return chosenTab;
    }
    async pingFlowTab() {
      const tab = await this.findFlowTab();
      if (!tab || tab.id === void 0) {
        return { state: "DISCONNECTED", error: "No Google Flow tab found" };
      }
      try {
        const reply = await timeoutable(chrome.tabs.sendMessage(tab.id, { type: "FLOWGRAPH_PING_FLOW" }), 8e3);
        const tabProjectId = projectIdFromUrl(tab.url ?? "");
        const status = {
          state: "CONNECTED",
          url: tab.url,
          title: tab.title ?? reply?.title,
          projectId: tabProjectId
        };
        return status.projectId ? { ...status, state: "READY" } : { ...status, state: "PROJECT_REQUIRED" };
      } catch {
        const projectId = projectIdFromUrl(tab.url ?? "");
        return {
          state: "ERROR",
          url: tab.url,
          title: tab.title,
          ...projectId ? { projectId } : {},
          error: "Flow content script did not respond to ping. Reload the Google Flow tab and retry."
        };
      }
    }
    /** Broadcast current Flow gate state to Sidepanel/Studio listeners. */
    async broadcastCurrentFlow() {
      let flow;
      try {
        flow = await this.pingFlowTab();
      } catch (error) {
        flow = { state: "ERROR", error: error instanceof Error ? error.message : String(error) };
      }
      await chrome.runtime.sendMessage({
        type: "FLOWGRAPH_EVENT",
        requestId: "sw:flow:changed",
        payload: { flow }
      }).catch(() => {
      });
    }
    /**
     * Attempt best-effort page-context cancellation on flow.google.com without calling
     * the dead legacy aisandbox-pa `flowMedia:cancelGeneration` endpoint (which poisons
     * session state on flow.google.com). When Flow exposes no live tile cancel button
     * or server-side cancel RPC, returns explicit `providerCancelled: false` warning metadata.
     */
    async cancelFlowGoogleMedia(tab, projectId, mediaId) {
      if (tab.id === void 0 || !mediaId) {
        return {
          ok: false,
          origin: "flow.google.com",
          providerCancelled: false,
          warning: "No active Google Flow tab was available for cancellation."
        };
      }
      const tabProjectId = projectIdFromUrl(tab.url ?? "");
      if (projectId && tabProjectId !== projectId) {
        return {
          ok: false,
          origin: "flow.google.com",
          providerCancelled: false,
          warning: `Flow tab project (${tabProjectId ?? "none"}) did not match cancellation project (${projectId}).`
        };
      }
      try {
        const results = await timeoutable(
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            args: [mediaId, projectId],
            func: (targetMediaId, expectedProj) => {
              if (expectedProj && !location.pathname.includes("/project/" + expectedProj)) {
                return { clicked: false, reason: "project-mismatch" };
              }
              const safeAttr = typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(targetMediaId) : targetMediaId.replace(/[^0-9a-zA-Z_-]/g, "");
              const node = document.querySelector(`[data-media-id="${safeAttr}"]`);
              const host = node?.closest?.("flow-tile-container, flow-video-tile, flow-image-tile, [data-media-id]") ?? node;
              if (!host) return { clicked: false, reason: "tile-not-mounted" };
              const cancelRe = /^(?:cancel|stop)(?:\s+generation)?$|(?:hủy|huỷ|dừng)\s*(?:tạo|sinh|video|hình ảnh)?/i;
              const deleteRe = /delete|remove|trash|xóa|xoá|thùng rác/i;
              const btn = Array.from(host.querySelectorAll("button")).find((b) => {
                if (b.disabled) return false;
                const label = `${b.getAttribute("aria-label") || ""} ${b.innerText || ""}`.replace(/\s+/g, " ").trim();
                return Boolean(label) && cancelRe.test(label) && !deleteRe.test(label);
              });
              if (!btn) return { clicked: false, reason: "no-cancel-control" };
              btn.click();
              return { clicked: true };
            }
          }),
          4e3
        );
        if (results?.[0]?.result?.clicked) {
          return {
            ok: true,
            origin: "flow.google.com",
            providerCancelled: true,
            method: "dom-cancel"
          };
        }
      } catch {
      }
      return {
        ok: true,
        origin: "flow.google.com",
        providerCancelled: false,
        warning: "flow.google.com exposes no server-side cancel RPC; local polling and in-flight request were aborted, but an already-submitted provider job may still finish."
      };
    }
  };
  var flowSession = new FlowSessionBridge();
  function isFlowGoogleOrigin(url) {
    try {
      return new URL(url ?? "").hostname === "flow.google.com";
    } catch {
      return false;
    }
  }

  // src/background/handlers/accountAndProjects.ts
  var deps2;
  function configureAccountAndProjectDeps(nextDeps) {
    deps2 = nextDeps;
  }
  function unwrapTrpc(json) {
    const root = json;
    return root?.result?.data?.json?.result;
  }
  function readFlowProjectCards(expectedUrl) {
    const unavailable = () => ({
      projects: [],
      source: "flow-dom",
      partial: true,
      error: "Ch\u01B0a \u0111\u1ECDc \u0111\u01B0\u1EE3c d\u1EF1 \xE1n. H\xE3y m\u1EDF trang danh s\xE1ch d\u1EF1 \xE1n Google Flow, \u0111\u1EE3i t\u1EA3i xong r\u1ED3i th\u1EED l\u1EA1i."
    });
    const page = new URL(location.href);
    if (location.href !== expectedUrl || page.origin !== "https://flow.google.com" || page.username || page.password || page.hash || [...page.searchParams.keys()].some((key) => key !== "pli")) return unavailable();
    const active = page.pathname.match(/^\/(?:u\/\d+\/)?project\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i);
    if (active) {
      const projectId = active[1].toLowerCase();
      const title = document.title.replace(/^Google Flow\s*[–—-]\s*/i, "").trim();
      const projectTitle = title && !/^Google Flow$/i.test(title) ? title.slice(0, 300) : "D\u1EF1 \xE1n \u0111ang m\u1EDF";
      return { projects: [{ projectId, projectTitle }], source: "flow-dom", partial: true };
    }
    if (!/^\/(?:u\/\d+\/)?$/.test(page.pathname)) return unavailable();
    const projects = [];
    const seen = /* @__PURE__ */ new Set();
    for (const link of document.querySelectorAll('a.project-thumbnail-container[href], a[href*="/project/"]')) {
      let url;
      try {
        url = new URL(link.getAttribute("href") ?? "", page.origin);
      } catch {
        continue;
      }
      if (url.origin !== page.origin || url.username || url.password || url.hash || [...url.searchParams.keys()].some((key) => key !== "pli")) continue;
      const match = url.pathname.match(/^\/(?:u\/\d+\/)?project\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i);
      if (!match) continue;
      const projectId = match[1].toLowerCase();
      if (seen.has(projectId)) continue;
      const card = link.closest(".project-card, flow-project-card");
      const title = (card?.innerText || card?.textContent || link.getAttribute("aria-label") || link.getAttribute("title") || "").split("\n").map((line) => line.trim()).find(Boolean);
      if (!title || /^(edit|delete)$/i.test(title)) continue;
      const img = typeof (card || link).querySelector === "function" ? (card || link).querySelector("img") : null;
      const thumbnailUrl = img?.getAttribute("src") || img?.currentSrc || void 0;
      seen.add(projectId);
      projects.push({
        projectId,
        projectTitle: title.slice(0, 300),
        ...thumbnailUrl ? { thumbnailUrl } : {}
      });
    }
    return projects.length ? { projects, source: "flow-dom", partial: true } : unavailable();
  }
  function readFlowAccountIdentity() {
    const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
    const nodes = Array.from(document.querySelectorAll(
      'a[aria-label], button[aria-label], [role="button"][aria-label], img[alt], [data-email], [title]'
    ));
    const texts = nodes.flatMap((n) => [
      n.getAttribute("aria-label") || "",
      n.getAttribute("data-email") || "",
      n.getAttribute("alt") || "",
      n.getAttribute("title") || ""
    ]);
    const ranked = [...texts.filter((t) => /google|tài khoản/i.test(t)), ...texts];
    for (const label of ranked) {
      const m = label.match(EMAIL);
      if (!m) continue;
      const nameMatch = label.match(/Tài khoản Google:\s*([^\n(]+)/i) || label.match(/Google Account:\s*([^\n(]+)/i);
      return { email: m[0].trim(), name: nameMatch ? nameMatch[1].trim() : void 0 };
    }
    return null;
  }
  async function handleAccountStatus() {
    const { findFlowTab: findFlowTab2, ensureSession: ensureSession2 } = deps2;
    let statusTabId;
    try {
      const tab = await findFlowTab2();
      if (!tab || tab.id === void 0) {
        return {
          state: "DISCONNECTED",
          error: "Ch\u1EC9 k\u1EBFt n\u1ED1i khi trang Google Flow \u0111ang m\u1EDF."
        };
      }
      statusTabId = tab.id;
      try {
        const injected = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: readFlowAccountIdentity
        });
        const userFromDom = injected?.[0]?.result;
        if (userFromDom?.email) {
          return {
            state: "CONNECTED",
            email: userFromDom.email,
            name: userFromDom.name
          };
        }
      } catch {
      }
      try {
        const wizInjected = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          world: "MAIN",
          func: () => {
            const wiz = window.WIZ_global_data;
            const rawEmail = wiz?.oPEP7c;
            const email = typeof rawEmail === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : void 0;
            return { email, signedIn: Boolean(wiz?.SNlM0e) };
          }
        });
        const wizIdentity = wizInjected?.[0]?.result;
        if (wizIdentity?.email) {
          return {
            state: "CONNECTED",
            email: wizIdentity.email
          };
        }
        if (wizIdentity?.signedIn) {
          return { state: "CONNECTED" };
        }
      } catch {
      }
      if (isFlowGoogleOrigin(tab.url)) {
        return { state: "CHECKING", error: "Ch\u01B0a x\xE1c minh \u0111\u01B0\u1EE3c t\xE0i kho\u1EA3n Google tr\xEAn tab Flow \u0111ang ch\u1ECDn." };
      }
      const auth = await ensureSession2();
      return {
        state: "CONNECTED",
        email: auth.user?.email,
        name: auth.user?.name,
        expiresAt: auth.expiresAt
      };
    } catch (error) {
      const normalized = normalizeError(error);
      if (normalized.code === "AUTH_EXPIRED") {
        const settled = async () => statusTabId === void 0 ? void 0 : await chrome.tabs.get(statusTabId).catch(() => void 0);
        let liveTab = await settled();
        let verdict = sessionExpiryVerdict({ tabStatus: liveTab?.status, discarded: liveTab?.discarded, confirmations: 1 });
        if (verdict === "RECHECK") {
          await new Promise((resolve) => setTimeout(resolve, SESSION_RECHECK_DELAY_MS));
          try {
            const auth = await ensureSession2();
            return { state: "CONNECTED", email: auth.user?.email, name: auth.user?.name, expiresAt: auth.expiresAt };
          } catch (recheckError) {
            const again = normalizeError(recheckError);
            if (again.code !== "AUTH_EXPIRED") {
              return { state: again.code === "NO_FLOW_TAB" ? "DISCONNECTED" : "ERROR", error: again.message };
            }
            liveTab = await settled();
            verdict = sessionExpiryVerdict({ tabStatus: liveTab?.status, discarded: liveTab?.discarded, confirmations: 2 });
          }
        }
        if (verdict === "CHECKING") return { state: "CHECKING" };
        return { state: "SESSION_EXPIRED", error: normalized.message };
      }
      return {
        state: normalized.code === "NO_FLOW_TAB" ? "DISCONNECTED" : "ERROR",
        error: normalized.message
      };
    }
  }
  async function detectFlowServiceTierFromUi() {
    try {
      const tab = await deps2.findFlowTab();
      if (!tab?.id) return void 0;
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const texts = Array.from(document.querySelectorAll("button, span, div, a")).map((element) => (element.textContent || "").replace(/\s+/g, " ").trim()).filter((text) => text.length > 0 && text.length <= 80);
          if (texts.some((text) => /(^|\s)ULTRA($|\s)/i.test(text))) return "SERVICE_TIER_ADVANCED";
          if (texts.some((text) => /(^|\s)PRO($|\s)/i.test(text))) return "SERVICE_TIER_INTERMEDIATE";
          return void 0;
        }
      });
      const inferred = results?.[0]?.result;
      return typeof inferred === "string" ? inferred : void 0;
    } catch {
      return void 0;
    }
  }
  async function handleCredits() {
    const { findFlowTab: findFlowTab2, ensureSession: ensureSession2, bearerHeaders: bearerHeaders2, clearSession, bridgeError: bridgeError2, providerError: providerError2 } = deps2;
    try {
      const tab = await findFlowTab2();
      if (tab?.id !== void 0 && isFlowGoogleOrigin(tab.url)) {
        try {
          const rpcRes = await timeoutable(
            chrome.scripting.executeScript({
              target: { tabId: tab.id },
              world: "MAIN",
              func: async () => {
                const wiz = window.WIZ_global_data;
                const at = wiz?.SNlM0e || "";
                if (!at) return { ok: false, text: "" };
                const bl = wiz?.cfb2h || "boq_labs-ai-sandbox-frontend_20261110.00_p0";
                const fsid = wiz?.FdrFJe || "";
                const hl = wiz?.eptZe || "vi";
                const reqid = String(1e5 + Math.floor(Math.random() * 899999));
                const accountPrefix = /^\/u\/\d+(?=\/|$)/.exec(location.pathname)?.[0] ?? "";
                const url = `${accountPrefix}/_/AiSandboxAngularFrontend/data/batchexecute?rpcids=nzlxg&source-path=${encodeURIComponent(location.pathname)}&bl=${encodeURIComponent(bl)}&f.sid=${encodeURIComponent(fsid)}&hl=${encodeURIComponent(hl)}&_reqid=${reqid}&rt=c`;
                const body = new URLSearchParams({
                  "f.req": JSON.stringify([[["nzlxg", "[]", null, "generic"]]]),
                  at
                });
                const response = await fetch(url, {
                  method: "POST",
                  credentials: "include",
                  headers: {
                    "x-same-domain": "1",
                    "content-type": "application/x-www-form-urlencoded;charset=UTF-8"
                  },
                  body: body.toString()
                });
                return { ok: response.ok, text: await response.text() };
              }
            }),
            REQUEST_TIMEOUT_MS
          );
          const raw = rpcRes?.[0]?.result?.text ?? "";
          const parsed = parseFlowCreditsBatchexecuteResponse(raw);
          if (parsed) {
            const serviceTier3 = await detectFlowServiceTierFromUi();
            return { credits: parsed.credits, resetAt: parsed.resetAt, serviceTier: serviceTier3 };
          }
        } catch {
        }
        try {
          const injected = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
              const containers = [...document.querySelectorAll(".credits-row, .credits-info-wrapper")];
              for (const el of containers) {
                const text = (el.textContent || "").replace(/\s+/g, " ").trim();
                const match = text.match(/\b(\d+)\s*(?:tín dụng Google Flow|Google Flow credits?)\b/i);
                if (match) {
                  const val = parseInt(match[1], 10);
                  if (!isNaN(val)) return val;
                }
              }
              return null;
            }
          });
          const domCredit = injected?.[0]?.result;
          if (typeof domCredit === "number") {
            const serviceTier3 = await detectFlowServiceTierFromUi();
            return { credits: domCredit, serviceTier: serviceTier3 };
          }
        } catch {
        }
        const serviceTier2 = await detectFlowServiceTierFromUi();
        return { error: "Kh\xF4ng \u0111\u1ECDc \u0111\u01B0\u1EE3c s\u1ED1 d\u01B0 t\xEDn d\u1EE5ng t\u1EEB Google Flow.", serviceTier: serviceTier2 };
      }
      let data = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        await ensureSession2();
        const response = await timeoutable(
          fetch(`${AISANDBOX_BASE}/credits`, { headers: bearerHeaders2() }),
          REQUEST_TIMEOUT_MS
        );
        const parsed = await response.json().catch(() => ({}));
        if (response.ok) {
          data = parsed;
          break;
        }
        if (response.status === 401 && attempt === 0) {
          clearSession();
          continue;
        }
        throw providerError2(response.status, parsed);
      }
      if (!data) throw bridgeError2("AUTH_EXPIRED", "Google Flow credits session could not be refreshed.", true);
      const credits = typeof data.credits === "number" ? data.credits : typeof data.remainingCredits === "number" ? data.remainingCredits : void 0;
      const serviceTier = typeof data.serviceTier === "string" ? data.serviceTier : await detectFlowServiceTierFromUi();
      return {
        credits,
        userPaygateTier: typeof data.userPaygateTier === "string" ? data.userPaygateTier : void 0,
        serviceTier
      };
    } catch (error) {
      const normalized = normalizeError(error);
      const serviceTier = await detectFlowServiceTierFromUi();
      return { error: normalized.message, serviceTier };
    }
  }
  async function handleProjectList() {
    const { flowLibraryTabIds: flowLibraryTabIds2, bridgeError: bridgeError2 } = deps2;
    const tabs = (await chrome.tabs.query({})).filter((tab2) => {
      try {
        const url = new URL(tab2.url ?? "");
        return tab2.id !== void 0 && (typeof flowLibraryTabIds2 === "undefined" || !flowLibraryTabIds2.has(tab2.id)) && url.protocol === "https:" && !url.username && !url.password && !url.port && (url.hostname === "flow.google.com" && /^\/(?:u\/\d+\/)?(?:project\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/?)?$/i.test(url.pathname) || url.hostname === "labs.google" && /^\/fx\/(?:[a-z]{2}(?:-[A-Za-z]{2})?\/)?tools\/flow(?:\/project\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?\/?$/i.test(url.pathname));
      } catch {
        return false;
      }
    });
    const foreground = tabs.filter((tab2) => tab2.active === true);
    const chosen = tabs.length === 1 ? tabs[0] : foreground.length === 1 ? foreground[0] : void 0;
    if (!chosen) throw bridgeError2(
      "PROJECT_LIST_UNAVAILABLE",
      tabs.length === 0 ? "Kh\xF4ng t\xECm th\u1EA5y tab Google Flow \u0111ang m\u1EDF." : "C\xF3 nhi\u1EC1u tab Google Flow v\xE0 ch\u01B0a x\xE1c \u0111\u1ECBnh \u0111\u01B0\u1EE3c tab \u0111ang s\u1EED d\u1EE5ng. H\xE3y chuy\u1EC3n sang tab Flow c\u1EA7n xem r\u1ED3i t\u1EA3i l\u1EA1i.",
      false
    );
    const tab = chosen;
    if (new URL(tab.url).hostname === "flow.google.com") {
      try {
        let data;
        for (let attempt = 0; attempt < 12; attempt++) {
          const current = await chrome.tabs.get(tab.id);
          if (current.url !== tab.url) throw new Error("Flow tab navigated");
          const results = await timeoutable(chrome.scripting.executeScript({
            target: { tabId: tab.id },
            world: "ISOLATED",
            func: readFlowProjectCards,
            args: [tab.url]
          }), REQUEST_TIMEOUT_MS);
          data = results[0]?.result;
          if (data?.projects?.length && !data.error) break;
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
        if (!data?.projects?.length || data.error) throw new Error("unavailable");
        if (/^\/(?:u\/\d+\/)?project\//i.test(new URL(tab.url).pathname)) {
          const activeProjectId = data.projects[0].projectId;
          const accountPrefix = new URL(tab.url).pathname.match(/^\/(u\/\d+\/)/i)?.[1] ?? "";
          const libraryUrl = `https://flow.google.com/${accountPrefix}`;
          let libraryTabId;
          try {
            const library = await chrome.tabs.create({
              url: libraryUrl,
              active: false,
              windowId: tab.windowId
            });
            libraryTabId = library.id;
            if (libraryTabId !== void 0 && typeof flowLibraryTabIds2 !== "undefined") flowLibraryTabIds2.add(libraryTabId);
            if (libraryTabId === void 0) throw new Error("temporary tab unavailable");
            let lastCount = 0;
            let stableReads = 0;
            let libraryProjects = [];
            for (let attempt = 0; attempt < 18; attempt++) {
              const current = await chrome.tabs.get(libraryTabId);
              if (current.url && !current.url.startsWith(libraryUrl)) {
                if (current.status === "complete") break;
              } else if (current.status === "complete") {
                const results = await chrome.scripting.executeScript({
                  target: { tabId: libraryTabId },
                  world: "ISOLATED",
                  func: readFlowProjectCards,
                  args: [current.url ?? libraryUrl]
                });
                const found = results[0]?.result;
                if (found?.projects?.length) {
                  const collected = new Map(libraryProjects.map((project) => [project.projectId, project]));
                  for (const project of found.projects) collected.set(project.projectId, project);
                  libraryProjects = Array.from(collected.values());
                  stableReads = libraryProjects.length === lastCount ? stableReads + 1 : 0;
                  lastCount = libraryProjects.length;
                  await chrome.scripting.executeScript({
                    target: { tabId: libraryTabId },
                    world: "ISOLATED",
                    func: () => {
                      const card = document.querySelector("a.project-thumbnail-container");
                      let parent = card?.parentElement;
                      while (parent && parent !== document.body && parent.scrollHeight <= parent.clientHeight + 4) parent = parent.parentElement;
                      const scroller = parent && parent.scrollHeight > parent.clientHeight + 4 ? parent : document.scrollingElement;
                      if (scroller) scroller.scrollTop = scroller.scrollHeight;
                    }
                  });
                  if (stableReads >= 3) break;
                }
              }
              await new Promise((resolve) => setTimeout(resolve, 550));
            }
            const sameTab = await chrome.tabs.get(tab.id);
            if (sameTab.url === tab.url && libraryProjects.some((project) => project.projectId === activeProjectId)) {
              const byId = new Map(libraryProjects.map((project) => [project.projectId, project]));
              byId.set(activeProjectId, { ...byId.get(activeProjectId), ...data.projects[0] });
              return { projects: Array.from(byId.values()), source: "flow-dom", partial: true };
            }
          } catch {
          } finally {
            if (libraryTabId !== void 0) {
              await chrome.tabs.remove(libraryTabId).catch(() => {
              });
              if (typeof flowLibraryTabIds2 !== "undefined") flowLibraryTabIds2.delete(libraryTabId);
            }
          }
        }
        return data;
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw bridgeError2(
          "PROJECT_LIST_UNAVAILABLE",
          `Kh\xF4ng \u0111\u1ECDc \u0111\u01B0\u1EE3c danh s\xE1ch d\u1EF1 \xE1n trong tab Google Flow: ${reason.slice(0, 160)}`,
          true
        );
      }
    }
    throw bridgeError2("PROJECT_LIST_UNAVAILABLE", "H\xE3y m\u1EDF trang danh s\xE1ch t\u1EA1i https://flow.google.com/ r\u1ED3i th\u1EED l\u1EA1i.", false);
  }
  function formatDefaultFlowProjectTitle(now = /* @__PURE__ */ new Date()) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const pad = (n) => String(n).padStart(2, "0");
    return `${months[now.getMonth()]} ${pad(now.getDate())} - ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }
  async function handleProjectCreate(projectTitle = "") {
    const { fxApiPost: fxApiPost2, findFlowTab: findFlowTab2, setActiveProjectId, bridgeError: bridgeError2, hasActiveGenerations } = deps2;
    if (hasActiveGenerations?.()) {
      throw bridgeError2("GENERATION_IN_PROGRESS", "Cannot create or switch Google Flow projects while a generation is in progress.", false);
    }
    const tab = await findFlowTab2();
    const explicitTitle = projectTitle.trim();
    const isGenericPlaceholder = !explicitTitle || explicitTitle === "D\u1EF1 \xE1n ch\u01B0a \u0111\u1EB7t t\xEAn";
    const effectiveLegacyTitle = !isGenericPlaceholder ? explicitTitle : formatDefaultFlowProjectTitle();
    if (!tab?.url || !isFlowGoogleOrigin(tab.url)) {
      try {
        const json = await fxApiPost2("trpc/project.createProject", buildCreateProjectRequest(effectiveLegacyTitle));
        const result = unwrapTrpc(json);
        if (result?.projectId) {
          setActiveProjectId(result.projectId);
          return { projectId: result.projectId, projectTitle: result.projectInfo?.projectTitle ?? effectiveLegacyTitle };
        }
      } catch {
      }
    }
    if (!tab || tab.id === void 0) {
      throw bridgeError2("NO_FLOW_TAB", "Ch\u01B0a m\u1EDF tab Google Flow. H\xE3y m\u1EDF https://flow.google.com/ r\u1ED3i th\u1EED l\u1EA1i.", false);
    }
    const tabId = tab.id;
    const currentUrl = tab.url || "";
    const flowPage = new URL(currentUrl);
    if (flowPage.hostname !== "flow.google.com" || flowPage.protocol !== "https:" || /^\/404(?:\/|$)/.test(flowPage.pathname)) {
      throw bridgeError2("FLOW_ACCOUNT_UNVERIFIED", "Open Google Flow with the intended account before creating a project.", false);
    }
    const previousProjectId = flowPage.pathname.match(/\/project\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i)?.[1]?.toLowerCase();
    const accountSlot = flowPage.pathname.match(/^\/u\/(\d+)(?:\/|$)/)?.[1];
    const libraryUrl = `https://flow.google.com/${accountSlot === void 0 ? "" : `u/${accountSlot}/`}`;
    if (flowPage.pathname !== new URL(libraryUrl).pathname) {
      await chrome.tabs.update(tabId, { url: libraryUrl });
      await new Promise((resolve) => setTimeout(resolve, 1800));
    }
    let clicked = false;
    for (let attempt = 0; attempt < 12; attempt++) {
      if (attempt === 0 || attempt === 3) {
        await deps2.dismissFlowOnboardingPopup?.(tabId);
      }
      const res = await chrome.scripting.executeScript({
        target: { tabId },
        func: () => {
          const btn = document.querySelector(".new-project-button") || Array.from(document.querySelectorAll("button, a")).find((el) => {
            const t = el.innerText?.toLowerCase() || "";
            const aria = el.getAttribute("aria-label")?.toLowerCase() || "";
            return t.includes("d\u1EF1 \xE1n m\u1EDBi") || t.includes("new project") || aria.includes("new project");
          });
          if (btn) {
            btn.click();
            return true;
          }
          return false;
        }
      }).catch(() => null);
      if (res?.[0]?.result) {
        clicked = true;
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
    if (!clicked) {
      throw bridgeError2("PROVIDER_ERROR", "Kh\xF4ng t\xECm th\u1EA5y n\xFAt t\u1EA1o d\u1EF1 \xE1n tr\xEAn tab Google Flow.", false);
    }
    let createdProjectId;
    let detectedFlowTitle;
    for (let attempt = 0; attempt < 25; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const freshTab = await chrome.tabs.get(tabId).catch(() => null);
      const url = freshTab?.url || "";
      const match = url.match(/\/project\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
      if (match && match[1].toLowerCase() !== previousProjectId) {
        createdProjectId = match[1];
        const cleaned = (freshTab?.title || "").replace(/^Google Flow\s*[–—-]\s*/i, "").trim();
        if (cleaned && !/^Google Flow$/i.test(cleaned)) {
          detectedFlowTitle = cleaned.slice(0, 300);
        }
        for (let settle = 0; settle < 6 && (!detectedFlowTitle || /^[A-Z][a-z]{2}\s+\d{1,2}\s+-\s+\d{1,2}:\d{2}$/.test(detectedFlowTitle)); settle++) {
          await new Promise((resolve) => setTimeout(resolve, 300));
          const settledTab = await chrome.tabs.get(tabId).catch(() => null);
          const settledTitle = (settledTab?.title || "").replace(/^Google Flow\s*[–—-]\s*/i, "").trim();
          if (settledTitle && !/^Google Flow$/i.test(settledTitle)) {
            detectedFlowTitle = settledTitle.slice(0, 300);
            if (!/^[A-Z][a-z]{2}\s+\d{1,2}\s+-\s+\d{1,2}:\d{2}$/.test(detectedFlowTitle)) break;
          }
        }
        break;
      }
    }
    if (!createdProjectId) {
      throw bridgeError2("PROVIDER_ERROR", "Google Flow ch\u01B0a \u0111i\u1EC1u h\u01B0\u1EDBng \u0111\u1EBFn d\u1EF1 \xE1n m\u1EDBi.", false);
    }
    await deps2.dismissFlowOnboardingPopup?.(tabId);
    setActiveProjectId(createdProjectId);
    const finalTitle = (!isGenericPlaceholder ? explicitTitle : void 0) || detectedFlowTitle || formatDefaultFlowProjectTitle();
    return { projectId: createdProjectId, projectTitle: finalTitle };
  }

  // src/background/referenceMediaIdentity.ts
  function asbFingerprint(url) {
    const match = url.match(/\/asb\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/);
    return match?.[1];
  }
  var ID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
  var MEDIA_IMAGE = new RegExp("/image/(" + ID + ")(?:[/?#]|$)", "i");
  var EXACT = new RegExp("^" + ID + "$", "i");
  var RAW_ASB_FP = /^[A-Za-z0-9_-]{20,}$/;
  function chipReferenceIdentity(source, attrMediaId) {
    const attr = (attrMediaId ?? "").trim();
    if (EXACT.test(attr)) return attr.toLowerCase();
    return source.match(MEDIA_IMAGE)?.[1]?.toLowerCase();
  }
  function extractRawOrUrlFingerprint(raw) {
    const value = (raw ?? "").trim();
    if (!value) return void 0;
    return asbFingerprint(value) ?? (RAW_ASB_FP.test(value) ? value : void 0);
  }
  function buildReferenceAsbPairs(options) {
    const map = /* @__PURE__ */ new Map();
    const record = (fpRaw, rawMediaId) => {
      const id = (rawMediaId ?? "").trim().toLowerCase();
      if (!EXACT.test(id)) return;
      const fp = extractRawOrUrlFingerprint(fpRaw);
      if (!fp) return;
      const prev = map.get(fp);
      if (!prev) {
        map.set(fp, id);
      } else if (prev !== id) {
        map.set(fp, "__ambiguous__");
      }
    };
    for (const entry of options.rpcEntries ?? []) {
      record(entry.thumbnailUrl, entry.mediaId);
      record(entry.previewUrl, entry.mediaId);
    }
    for (const item of options.verifiedByMediaId ?? []) {
      for (const fp of item.fps) {
        record(fp, item.mediaId);
      }
    }
    return [...map.entries()];
  }
  var FLOW_READ_REFERENCE_CHIP_IDS_SRC = `function (knownAsbPairs) {
  if (location.pathname.includes('/edit/')) return [];
  var editor = document.querySelector('flow-base-prompt-box .ProseMirror[contenteditable="true"], flow-base-prompt-box [data-slate-editor="true"][contenteditable="true"], flow-base-prompt-box [role="textbox"][contenteditable="true"]')
    || document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
    || document.querySelector('.ProseMirror[contenteditable="true"]')
    || document.querySelector('[role="textbox"][contenteditable="true"]');
  if (!editor) return [];

  var exactUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var pathUuid = /\\/(?:image|media)\\/([0-9a-f-]{36})(?:[/?#]|$)/i;
  var asbRe = /\\/asb\\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/;
  var asbToId = new Map();

  var recordAsb = function (fp, rawId) {
    if (!fp) return;
    if (rawId === '__ambiguous__') {
      asbToId.set(fp, '__ambiguous__');
      return;
    }
    var id = String(rawId || '').trim().toLowerCase();
    if (!exactUuid.test(id)) return;
    var prev = asbToId.get(fp);
    if (!prev) asbToId.set(fp, id);
    else if (prev !== id) asbToId.set(fp, '__ambiguous__');
  };

  if (Array.isArray(knownAsbPairs)) {
    for (var k = 0; k < knownAsbPairs.length; k += 1) {
      var pair = knownAsbPairs[k];
      if (Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'string') {
        recordAsb(pair[0], pair[1]);
      }
    }
  }

  var tileImgs = document.querySelectorAll('flow-image-tile img[data-media-id], flow-image-tile img, flow-tile-container img');
  for (var t = 0; t < tileImgs.length; t += 1) {
    var tileImg = tileImgs[t];
    var tileHost = tileImg.closest ? tileImg.closest('flow-image-tile, flow-tile-container') : null;
    var tileIds = [];
    var hostChain = [tileImg, tileHost];
    for (var h = 0; h < hostChain.length; h += 1) {
      var host = hostChain[h];
      if (!host || !host.getAttribute) continue;
      var attrs = ['data-media-id', 'data-asset-id', 'data-id'];
      for (var a = 0; a < attrs.length; a += 1) {
        var val = String(host.getAttribute(attrs[a]) || '').trim().toLowerCase();
        if (exactUuid.test(val) && tileIds.indexOf(val) < 0) tileIds.push(val);
      }
    }
    if (tileIds.length !== 1) continue;
    var mid = tileIds[0];
    var tileUrls = [
      tileImg.currentSrc,
      tileImg.getAttribute && tileImg.getAttribute('src'),
      tileImg.getAttribute && tileImg.getAttribute('data-src'),
      tileImg.src,
    ];
    for (var tu = 0; tu < tileUrls.length; tu += 1) {
      var u = tileUrls[tu];
      if (!u) continue;
      var m = String(u).match(asbRe);
      if (m && m[1]) recordAsb(m[1], mid);
    }
  }

  var composer = editor.closest ? editor.closest('flow-base-prompt-box, flow-prompt-box') : null;
  var editorRect = editor.getBoundingClientRect();
  var swap = Array.prototype.slice.call(document.querySelectorAll('button')).find(function (button) {
    return Array.prototype.slice.call(button.querySelectorAll('i.google-symbols, .google-symbols, i.material-icons'))
      .some(function (icon) { return (icon.textContent || '').trim() === 'swap_horiz'; });
  });
  var frameRoots = []
    .concat(swap ? [swap.previousElementSibling, swap.nextElementSibling] : [])
    .concat(Array.prototype.slice.call(document.querySelectorAll('.frame-trigger')))
    .filter(Boolean);

  var isVisible = function (el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  var isExcluded = function (el) {
    if (el.closest && el.closest('.cdk-overlay-pane, .mobile-overlay')) return true;
    return frameRoots.some(function (root) { return root.contains(el); });
  };

  var scope = composer || document;
  var primarySelector = 'flow-image-ingredient-chip button.chip-container, button.chip-container[aria-label="Ingredient"], button.chip-container[aria-label="Th\xE0nh ph\u1EA7n"], button.chip-container[aria-label="Th\xE0nh ph\u1EA7n t\u1EA1o h\xECnh \u1EA3nh"]';
  var primary = Array.prototype.slice.call(scope.querySelectorAll(primarySelector))
    .filter(function (b) { return !isExcluded(b) && isVisible(b); });
  if (primary.length === 0 && scope !== document) {
    primary = Array.prototype.slice.call(document.querySelectorAll(primarySelector))
      .filter(function (b) { return !isExcluded(b) && isVisible(b); });
  }

  var chips = primary;
  if (chips.length === 0) {
    chips = Array.prototype.slice.call(document.querySelectorAll('button'))
      .filter(function (button) {
        if (isExcluded(button)) return false;
        var hasCancel = Array.prototype.slice.call(button.querySelectorAll('i.google-symbols, .google-symbols'))
          .some(function (icon) { return (icon.textContent || '').trim() === 'cancel'; });
        if (!hasCancel || !button.querySelector('img, video, [data-media-id]')) return false;
        var rect = button.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.width <= 90 && rect.height <= 90
          && rect.bottom >= editorRect.top - 220 && rect.top <= editorRect.bottom + 80;
      });
  }

  return chips.map(function (b) {
    if (b.getAttribute('aria-busy') === 'true') return '__pending__';
    var img = b.querySelector('img');
    var carriers = [
      b,
      img,
      b.closest ? b.closest('flow-ingredient-chip, flow-image-ingredient-chip') : null,
    ].concat(Array.prototype.slice.call(b.querySelectorAll('[data-media-id]')));

    var ids = [];
    for (var c = 0; c < carriers.length; c += 1) {
      var carrier = carriers[c];
      if (!carrier || !carrier.getAttribute) continue;
      var attrNames = ['data-media-id', 'data-asset-id', 'data-id'];
      for (var n = 0; n < attrNames.length; n += 1) {
        var av = String(carrier.getAttribute(attrNames[n]) || '').trim().toLowerCase();
        if (exactUuid.test(av) && ids.indexOf(av) < 0) ids.push(av);
      }
    }

    var urls = img
      ? [
          img.currentSrc,
          img.getAttribute && img.getAttribute('src'),
          img.getAttribute && img.getAttribute('data-src'),
          img.src,
        ]
      : [];
    for (var i = 0; i < urls.length; i += 1) {
      var url = urls[i];
      if (!url) continue;
      var pathMatch = String(url).match(pathUuid);
      if (pathMatch && pathMatch[1] && exactUuid.test(pathMatch[1])) {
        var pid = pathMatch[1].toLowerCase();
        if (ids.indexOf(pid) < 0) ids.push(pid);
      }
      var fpMatch = String(url).match(asbRe);
      if (fpMatch && fpMatch[1]) {
        var mapped = asbToId.get(fpMatch[1]);
        if (mapped === '__ambiguous__') return '__unverified__';
        if (mapped && exactUuid.test(mapped) && ids.indexOf(mapped) < 0) {
          ids.push(mapped);
        }
      }
    }

    return ids.length === 1 ? ids[0] : '__unverified__';
  });
}`;

  // src/background/videoTileDetection.ts
  function decideVideoTileArrival(before, now, maxCandidates = 4) {
    const known = new Set(before.tokens.filter(Boolean));
    const unknownIndexes = [];
    const rotatedIndexes = [];
    now.tokens.forEach((token, index) => {
      if (!token) return;
      if (known.has(token)) return;
      unknownIndexes.push(index);
      if (index < before.tokens.length && before.tokens[index]) rotatedIndexes.push(index);
    });
    const grew = now.tokens.length > before.tokens.length;
    const appeared = grew || unknownIndexes.length > 0;
    const lazyIndexes = now.tokens.map((token, index) => token ? -1 : index).filter((index) => index >= 0);
    const candidates = grew ? Array.from(/* @__PURE__ */ new Set([...unknownIndexes, ...lazyIndexes])).sort((a, b) => a - b).slice(0, maxCandidates) : appeared ? unknownIndexes.slice(0, maxCandidates) : [];
    return {
      grew,
      appeared,
      unknownIndexes,
      candidates,
      rotated: !grew && rotatedIndexes.length > 0
    };
  }
  function editorPromptMatches(editorPrompt, expectedPrompt) {
    const expected = normalizePrompt(expectedPrompt);
    if (!expected) return false;
    const seen = normalizePrompt(editorPrompt);
    if (!seen) return false;
    return seen.includes(expected.slice(0, Math.min(40, expected.length)));
  }
  function exactEditorPromptMatches(editorPrompt, expectedPrompt) {
    const expected = normalizePrompt(expectedPrompt);
    const seen = normalizePrompt(editorPrompt);
    if (!expected || !seen) return false;
    if (seen === expected || seen.includes(expected)) return true;
    const overlap = Math.min(seen.length, expected.length);
    if (overlap < 300) return false;
    const head = expected.slice(0, Math.min(200, expected.length));
    const tail = expected.slice(Math.max(0, overlap - 120), overlap);
    if (seen.startsWith(head) && seen.startsWith(expected.slice(0, overlap))) {
      return overlap >= expected.length * 0.8;
    }
    return seen.includes(head) && seen.includes(tail) && overlap >= expected.length * 0.8;
  }
  function normalizePrompt(value) {
    return (value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
  }
  var EDITOR_PLACEHOLDER_PREFIXES = [
    "m\xF4 t\u1EA3 c\xE1ch ch\u1EC9nh s\u1EEDa",
    "describe how to edit",
    "describe your edit",
    "add a prompt",
    "enter a prompt",
    "nh\u1EADp prompt"
  ];
  function selectAttributedImageMediaId(args) {
    const expected = (args.expectedPrompt ?? "").replace(/\s+/g, " ").trim().toLowerCase();
    if (!expected) return void 0;
    for (const candidate of args.candidates) {
      if (!candidate.mediaId) continue;
      if (candidate.matchedPrompt === true) return candidate.mediaId;
      if (candidate.matchedPrompt === false) continue;
      if (candidate.editorPrompt && exactEditorPromptMatches(candidate.editorPrompt, expected)) {
        return candidate.mediaId;
      }
    }
    return void 0;
  }
  function isPostSubmitClipId(mediaId, preSubmitIds) {
    if (!mediaId) return false;
    const id = mediaId.toLowerCase();
    return !preSubmitIds.some((before) => before.toLowerCase() === id);
  }

  // src/shared/generationPreflight.ts
  var COST_SCALAR_FIELDS = [
    "aspectRatio",
    "durationSeconds",
    "batchCount",
    "targetResolution",
    "seed"
  ];
  function isCostScalarField(field) {
    return COST_SCALAR_FIELDS.includes(field);
  }
  function shouldToleratePreflightFailure(write, reply) {
    if (write.field === "model" || write.field === "seed" || write.field === "prompt") return false;
    if (isCostScalarField(write.field)) return reply?.code === "NO_UI_COUNTERPART";
    if (write.optional) return true;
    if (reply?.code === "NO_UI_COUNTERPART") return true;
    return write.field === "mode";
  }
  function preflightFailureCode(write, reply) {
    if (write.field === "model") return "INVALID_MODEL";
    if (isCostScalarField(write.field)) {
      return reply?.code === "UI_NOT_READY" ? "UI_NOT_READY" : "INVALID_INPUT";
    }
    return reply?.code ?? "PREFLIGHT_FAILED";
  }
  var FLOW_PROMPT_SAFE_LIMIT = 1150;
  function normalizeComposerPrompt(text) {
    return String(text ?? "").normalize("NFC").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }
  function truncateFlowPrompt(prompt) {
    const text = normalizeComposerPrompt(prompt);
    if (text.length <= FLOW_PROMPT_SAFE_LIMIT) return text;
    const part = text.slice(0, FLOW_PROMPT_SAFE_LIMIT);
    const boundary = part.lastIndexOf(" ");
    return (boundary > FLOW_PROMPT_SAFE_LIMIT / 2 ? part.slice(0, boundary) : part).trimEnd();
  }
  function expectedSubmittedPrompt(prompt) {
    return truncateFlowPrompt(prompt);
  }
  function composerPromptMatchesExpected(liveText, expected) {
    return normalizeComposerPrompt(liveText ?? "") === normalizeComposerPrompt(expected);
  }
  function shouldFailClosedOnMediaBindFailure(kind, slot) {
    if (kind === "i2v" && slot === "startImage") return false;
    return slot === "startImage" || slot === "endImage" || slot === "referenceMedia";
  }
  function referenceMediaExactlyBound(requested, applied) {
    return requested.length > 0 && requested.length === applied.length && requested.every((id, index) => id === applied[index]);
  }
  function canSubmitGenerateWithMediaBindings(args) {
    if (args.kind === "interpolation") {
      if (args.hasStart && !args.startBound) return false;
      if (args.hasEnd && !args.endBound) return false;
    }
    if ((args.kind === "reference" || args.kind === "t2i") && args.hasRefs && !args.referenceBound) return false;
    if (args.kind === "t2i" && !args.hasRefs && args.hasLingeringMedia) return false;
    return true;
  }
  var VIDEO_COMPOSER_KINDS = /* @__PURE__ */ new Set([
    "i2v",
    "t2v",
    "extend",
    "interpolation",
    "reference",
    "upscale"
  ]);
  function requiredComposerModality(kind) {
    return kind && VIDEO_COMPOSER_KINDS.has(kind) ? "video" : "image";
  }
  function composerModalityFromChipText(text) {
    const chip = (text ?? "").replace(/\s+/g, " ").trim().toLowerCase();
    if (!chip) return "unknown";
    if (chip.includes("video") || chip.includes("veo") || chip.includes("omni")) return "video";
    if (chip.includes("banana") || chip.includes("imagen")) return "image";
    if (/\d+\s*(giây|s\b|secs?|seconds?)\b/.test(chip)) return "video";
    if (/\b(720p|1080p|4k)\b/.test(chip)) return "video";
    return "image";
  }
  function canSubmitGenerateWithComposerMode(args) {
    return composerModalityFromChipText(args.liveChipText) === requiredComposerModality(args.kind);
  }
  function normalizeFlowModelLabel(value) {
    return value.replace(/🍌/g, " ").replace(/arrow_drop_down/gi, " ").replace(/volume_up/gi, " ").replace(/\s*sẽ ngừng hoạt động vào ngày[^]*$/i, "").replace(/\s*(?:will be )?deprecated\b[^]*$/i, "").replace(/[–—]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();
  }
  function canonicalizeFlowModelLabel(value) {
    return normalizeFlowModelLabel(value).replace(/\bomni 1\.[12] flash\b/g, "omni flash").replace(/\bnano banana 2\.1\b/g, "nano banana 2");
  }
  function flowModelOptionMatchesRequested(optionText, requested) {
    const text = canonicalizeFlowModelLabel(optionText);
    const req = canonicalizeFlowModelLabel(requested);
    if (!text || !req) return false;
    if (text === req) return true;
    const reqPro = /\bpro\b/.test(req);
    const reqLite = /\blite\b/.test(req);
    const reqFast = /\bfast\b/.test(req);
    const reqQuality = /\bquality\b/.test(req);
    const reqLowerPriority = /\blower priority\b/.test(req);
    const textPro = /\bpro\b/.test(text);
    const textLite = /\blite\b/.test(text);
    const textFast = /\bfast\b/.test(text);
    const textQuality = /\bquality\b/.test(text);
    const textLowerPriority = /\blower priority\b/.test(text);
    if (req.includes("banana") || text.includes("banana")) {
      if (!req.includes("banana") || !text.includes("banana")) return false;
      if (reqPro) return textPro && !textLite;
      if (reqLite) return textLite;
      if (/\b3\b/.test(req)) return /\b3\b/.test(text) && !textLite && !textPro;
      if (req.includes("2")) return /\b2\b/.test(text) && !textLite && !textPro;
      return false;
    }
    if (req.includes("veo") || text.includes("veo")) {
      if (!req.includes("veo") || !text.includes("veo")) return false;
      if (reqLowerPriority !== textLowerPriority) return false;
      if (reqQuality) return textQuality;
      if (reqFast) return textFast && !textQuality;
      if (reqLite) return textLite && !textQuality;
      return false;
    }
    if (req.includes("omni") || text.includes("omni")) {
      if (text.includes("veo") || text.includes("banana")) return false;
      return text.includes("omni") && req.includes("omni");
    }
    return text.endsWith(` ${req}`) || req.endsWith(` ${text}`);
  }
  function composerChipMatchesRequestedModel(chipText, requested) {
    return flowModelOptionMatchesRequested(chipText ?? "", requested);
  }
  function shouldFailClosedWhenDebuggerUnavailable(attached) {
    return !attached;
  }
  function canSubmitGenerateWithScalarSettings(args) {
    for (const field of COST_SCALAR_FIELDS) {
      const value = args.requested[field];
      if (value === void 0 || value === null || value === "" || typeof value === "number" && Number.isNaN(value)) continue;
      if (field === "seed") {
        if (!args.verified.seed) return false;
        continue;
      }
      if (args.verified[field] || args.fixedByModel?.[field]) continue;
      return false;
    }
    return true;
  }

  // src/runtime/executors/modelKeyPolicy.ts
  function modelFamilyOfKey(key) {
    const k = String(key ?? "").trim().toLowerCase();
    if (!k) return "unknown";
    if (k.startsWith("abra_") || k.startsWith("omni_") || k.startsWith("veo_omni_flash_")) return "omni";
    if (k.startsWith("veo_")) return "veo";
    if (k.includes("banana") || k === "narwhal") return "banana";
    return "unknown";
  }
  function modelFamilyOfLabel(label) {
    const l = String(label ?? "").toLowerCase();
    if (!l.trim()) return "unknown";
    if (/\bomni\b|\babra\b/.test(l)) return "omni";
    if (/\bveo\b/.test(l)) return "veo";
    if (/banana/.test(l)) return "banana";
    return "unknown";
  }
  function modelKeyContradictsLabel(key, label) {
    const kf = modelFamilyOfKey(key);
    const lf = modelFamilyOfLabel(label);
    return kf !== "unknown" && lf !== "unknown" && kf !== lf;
  }

  // src/adapters/google-flow/FlowCapabilityRouter.ts
  function model(payload) {
    return String(payload.modelKey || "").trim().toLowerCase();
  }
  function resolveFlowCapabilityRoute(payload) {
    if (payload.transportPreference === "FLOW_UI") {
      return {
        primary: "FLOW_UI",
        reason: "User explicitly forced Flow UI transport."
      };
    }
    const key = model(payload);
    if (/^Omni\s*1\.2(?:\s+Flash)?$/i.test(String(payload.modelLabel || "").trim()) && ["t2v", "i2v", "interpolation", "reference"].includes(payload.kind)) {
      return { primary: "FLOW_UI", reason: "Omni 1.2 requires verified live Length control." };
    }
    if (modelKeyContradictsLabel(key, payload.modelLabel)) {
      return {
        primary: "FLOW_UI",
        reason: `Model key ${key} contradicts node model "${payload.modelLabel}"; batch route refused.`
      };
    }
    switch (payload.kind) {
      case "t2i":
        return {
          primary: "FLOW_UI",
          reason: "T2I uses the signed-in Flow composer; ogiZ0b x1 returned HTTP 400 and its current batch contract is unverified."
        };
      case "t2v":
        if (key.startsWith("abra_t2v_")) {
          return {
            primary: "BATCH_RPC",
            fallback: "FLOW_UI",
            reason: "Omni text-to-video YhhmEf is captured; UI remains a compatibility fallback."
          };
        }
        return {
          primary: "FLOW_UI",
          reason: "Non-Omni T2V batch payload is not assumed from Omni captures."
        };
      case "i2v":
        if (key.startsWith("abra_i2v_")) {
          return {
            primary: "BATCH_RPC",
            fallback: "FLOW_UI",
            reason: "Omni first-frame I2V uses captured eb1hJf positional payload."
          };
        }
        return {
          primary: "FLOW_UI",
          reason: "Veo I2V remains on FlowGraph's verified UI path until its current batch shape is live-verified locally."
        };
      case "interpolation":
        if (key.startsWith("abra_i2v_") || key.startsWith("omni_flash_i2v_")) {
          return {
            primary: "BATCH_RPC",
            fallback: "FLOW_UI",
            reason: "Omni First+Last uses captured nprQif."
          };
        }
        return {
          primary: "FLOW_UI",
          reason: "Veo start/end is not inferred from the Omni nprQif capture."
        };
      case "reference":
        if (key.startsWith("abra_r2v_")) {
          return {
            primary: "BATCH_RPC",
            fallback: "FLOW_UI",
            reason: "Omni Ingredients/reference video uses captured MZZa6b."
          };
        }
        return {
          primary: "FLOW_UI",
          reason: "Veo reference-video is not inferred from the Omni MZZa6b capture."
        };
      case "imageUpscale":
        return {
          primary: "FLOW_UI",
          reason: "Live 2026-11-13: Flow editor image Download 2K Upscaled -> exact Blob -> project-local image-idb artifact. 4K requires account entitlement."
        };
      case "videoUpscale":
      case "upscale":
        return {
          primary: "FLOW_UI",
          reason: "Live 2026-11-13: Flow editor video Download 1080p Upscaled -> exact MP4 Blob -> project-local stitch-idb artifact. 4K requires account entitlement."
        };
      case "extend":
        return {
          primary: "FLOW_UI",
          reason: "Video extend/edit has no current FlowKit batch capture; keep FlowGraph verified UI path."
        };
      default:
        return {
          primary: "UNSUPPORTED",
          reason: `No Google Flow transport route for ${String(payload.kind)}.`
        };
    }
  }
  var FALLBACK_ELIGIBLE_BATCH_CODES = /* @__PURE__ */ new Set([
    "NO_AT_TOKEN",
    // Only a proven pre-POST unavailability may submit via another transport.
    // Missing injection results and HTTP errors can follow an accepted POST.
    "BATCH_RPC_UNAVAILABLE"
  ]);
  function mayFallbackFromBatch(errorCode, reason) {
    if (reason !== void 0 && reason !== errorCode) {
      return false;
    }
    return FALLBACK_ELIGIBLE_BATCH_CODES.has(errorCode);
  }

  // src/background/swPayloadRouter.ts
  var ENDPOINT_BY_KIND = {
    t2i: "projects/{projectId}/flowMedia:batchGenerateImages",
    i2v: "video:batchAsyncGenerateVideoStartImage",
    t2v: "video:batchAsyncGenerateVideoText",
    extend: "video:batchAsyncGenerateVideoEditVideo",
    interpolation: "video:batchAsyncGenerateVideoStartAndEndImage",
    reference: "video:batchAsyncGenerateVideoReferenceImages",
    upscale: "video:batchAsyncGenerateVideoUpsampleVideo",
    videoUpscale: "video:batchAsyncGenerateVideoUpsampleVideo",
    imageUpscale: "flow/upsampleImage"
  };
  function endpointFor(payload) {
    const template = ENDPOINT_BY_KIND[payload.kind];
    return template.replace("{projectId}", payload.projectId);
  }
  function buildRequestPayload(payload) {
    const ctx = clientContext(payload.projectId, payload.recaptchaToken ?? "");
    const batchId = crypto.randomUUID();
    switch (payload.kind) {
      case "t2i":
        return buildT2iRequest(payload, ctx, batchId);
      case "i2v": {
        if (!payload.startImage)
          throw bridgeError("INVALID_INPUT", "i2v requires a start image mediaId", false);
        return buildI2vRequest(
          payload,
          ctx,
          batchId
        );
      }
      case "t2v":
        return buildT2vRequest(payload, ctx, batchId);
      case "extend": {
        if (!payload.videoInput)
          throw bridgeError("INVALID_INPUT", "extend requires a video input mediaId", false);
        return buildExtendRequest(
          payload,
          ctx,
          batchId
        );
      }
      case "interpolation": {
        if (!payload.startImage || !payload.endImage)
          throw bridgeError("INVALID_INPUT", "interpolation requires start and end images", false);
        return buildInterpolationRequest(
          payload,
          ctx,
          batchId
        );
      }
      case "reference": {
        const refs = payload.imageRefs ?? [];
        if (!refs.length)
          throw bridgeError("INVALID_INPUT", "reference requires at least one image", false);
        return buildReferenceRequest(
          payload,
          ctx,
          batchId
        );
      }
      case "upscale":
      case "videoUpscale": {
        if (!payload.videoInput)
          throw bridgeError("INVALID_INPUT", "upscale requires a video input mediaId", false);
        return buildUpsampleRequest(
          payload,
          ctx,
          batchId
        );
      }
      case "imageUpscale": {
        const mediaId = payload.imageRefs?.[0]?.mediaId || payload.mediaId;
        if (!mediaId)
          throw bridgeError("INVALID_INPUT", "imageUpscale requires an image mediaId", false);
        let targetResolution = payload.targetResolution || "UPSAMPLE_IMAGE_RESOLUTION_2K";
        if (targetResolution === "2K") targetResolution = "UPSAMPLE_IMAGE_RESOLUTION_2K";
        if (targetResolution === "4K") targetResolution = "UPSAMPLE_IMAGE_RESOLUTION_4K";
        return {
          mediaId,
          targetResolution,
          clientContext: ctx
        };
      }
      default:
        throw bridgeError("UNSUPPORTED_KIND", `Unsupported generation kind: ${payload.kind}`, false);
    }
  }

  // src/background/swClaimedMedia.ts
  var claimedVideoIds = /* @__PURE__ */ new Set();
  var claimedImageIds = /* @__PURE__ */ new Set();
  function claimSet(type) {
    return type === "IMAGE" ? claimedImageIds : claimedVideoIds;
  }
  function storageKeyFor(type) {
    return type === "IMAGE" ? "flowgraph_claimed_image_ids" : "flowgraph_claimed_video_ids";
  }
  var MAX_CLAIMED_MEDIA_IDS = 500;
  var loadedTypes = /* @__PURE__ */ new Set();
  async function ensureLoaded(type) {
    const set = claimSet(type);
    if (loadedTypes.has(type)) return set;
    try {
      const storageKey = storageKeyFor(type);
      const data = await chrome.storage.local.get(storageKey);
      if (Array.isArray(data?.[storageKey])) {
        const current = Array.from(set);
        set.clear();
        for (const id of data[storageKey]) if (typeof id === "string") set.add(id);
        for (const id of current) {
          set.delete(id);
          set.add(id);
        }
      }
      loadedTypes.add(type);
    } catch {
    }
    return set;
  }
  async function isMediaIdClaimed(projectId, mediaId, type) {
    const key = `${projectId}:${mediaId}`;
    if (claimSet(type).has(key)) return true;
    return (await ensureLoaded(type)).has(key);
  }
  async function markMediaIdClaimed(projectId, mediaId, type) {
    const set = await ensureLoaded(type);
    const key = `${projectId}:${mediaId}`;
    set.delete(key);
    set.add(key);
    while (set.size > MAX_CLAIMED_MEDIA_IDS) set.delete(set.values().next().value);
    try {
      await chrome.storage.local.set({ [storageKeyFor(type)]: Array.from(set) });
    } catch {
    }
  }
  async function isVideoIdClaimed(projectId, mediaId) {
    return isMediaIdClaimed(projectId, mediaId, "VIDEO");
  }
  async function markVideoIdClaimed(projectId, mediaId) {
    return markMediaIdClaimed(projectId, mediaId, "VIDEO");
  }

  // src/adapters/google-flow/batch/FlowBatchProtocol.ts
  var FLOW_BATCH_PATH = "/_/AiSandboxAngularFrontend/data/batchexecute";
  var FLOW_BATCH_MEDIA_HOST = "flow-content.google";
  var FLOW_BATCH_CAPTCHA_SLOT = "__CAPTCHA__";
  var FLOW_BATCH_RPC = {
    GENERATE_IMAGE: "ogiZ0b",
    GENERATE_VIDEO: "eb1hJf",
    GENERATE_VIDEO_TEXT: "YhhmEf",
    GENERATE_VIDEO_FIRST_LAST: "nprQif",
    GENERATE_VIDEO_REFERENCES: "MZZa6b",
    OPERATION: "jwpduf",
    PROJECT_MEDIA: "Zzl0ze",
    MEDIA: "as29s",
    UPLOAD_IMAGE: "maseQ",
    UPSCALE_IMAGE: "SPrCad"
  };
  var FLOW_BATCH_CAPTCHA_ACTION = {
    IMAGE: "IMAGE_GENERATION",
    VIDEO: "VIDEO_GENERATION"
  };
  var defaultIdFactory = () => crypto.randomUUID().toUpperCase();
  var SURFACE_ID = 22;
  var FULL_FRAME_CROP = [null, 0.0038759689922481244, 1, 0.9961240310077519];
  var REF_TYPE_IMAGE = 1;
  var BASE_TYPE_IMAGE = 2;
  var IMAGE_MODEL_ALIASES = {
    NANO_BANANA_PRO: "GEM_PIX_2",
    NANO_BANANA_2: "NARWHAL",
    NANO_BANANA_2_LITE: "HARBOR_SEAL",
    NANO_BANANA_LITE: "HARBOR_SEAL"
  };
  var IMAGE_MODEL_ID_RE = /^[A-Z][A-Z0-9_]{1,95}$/;
  var IMAGE_ASPECT_BY_NAME = {
    IMAGE_ASPECT_RATIO_SQUARE: 1,
    IMAGE_ASPECT_RATIO_PORTRAIT: 2,
    IMAGE_ASPECT_RATIO_LANDSCAPE: 3,
    IMAGE_ASPECT_RATIO_PORTRAIT_THREE_FOUR: 4,
    IMAGE_ASPECT_RATIO_PORTRAIT_FOUR_THREE: 4,
    IMAGE_ASPECT_RATIO_LANDSCAPE_FOUR_THREE: 5,
    "1:1": 1,
    "9:16": 2,
    "16:9": 3,
    "3:4": 4,
    "4:3": 5
  };
  var VIDEO_ASPECT_BY_NAME = {
    VIDEO_ASPECT_RATIO_PORTRAIT: 1,
    VIDEO_ASPECT_RATIO_LANDSCAPE: 2,
    "9:16": 1,
    "16:9": 2
  };
  var FlowBatchProtocolError = class extends Error {
    constructor(message) {
      super(message);
      this.name = "FlowBatchProtocolError";
    }
  };
  var FlowBatchRpcError = class extends Error {
    constructor(rpcId, detail) {
      super(`${rpcId} failed: ${JSON.stringify(detail)}`);
      this.rpcId = rpcId;
      this.detail = detail;
      this.name = "FlowBatchRpcError";
    }
  };
  function resolveFlowImageModel(model2) {
    if (typeof model2 !== "string") return "GEM_PIX_2";
    const normalized = model2.trim().toUpperCase().replace(/-/g, "_");
    if (IMAGE_MODEL_ALIASES[normalized]) return IMAGE_MODEL_ALIASES[normalized];
    if (IMAGE_MODEL_ID_RE.test(normalized)) return normalized;
    return "GEM_PIX_2";
  }
  function resolveFlowImageAspect(aspect) {
    if (typeof aspect === "number" && Number.isInteger(aspect) && aspect >= 1 && aspect <= 5) {
      return aspect;
    }
    const key = typeof aspect === "string" ? aspect.match(/\b(?:1:1|9:16|16:9|3:4|4:3)\b/)?.[0] ?? aspect.trim() : "";
    const value = IMAGE_ASPECT_BY_NAME[key];
    if (value) return value;
    throw new FlowBatchProtocolError(`Unknown image aspect: ${String(aspect)}`);
  }
  function resolveFlowFirstLastModelKey(model2) {
    const key = String(model2 || "").trim();
    const match = key.match(/^abra_i2v_(4|6|8|10)s(_360p)?$/i);
    if (match) {
      return `omni_flash_i2v_${match[1]}s_first_last${match[2] ?? ""}`;
    }
    return key;
  }
  function resolveFlowVideoAspect(aspect) {
    if (aspect === 1 || aspect === 2) return aspect;
    const key = typeof aspect === "string" ? aspect.match(/\b(?:9:16|16:9)\b/)?.[0] ?? aspect.trim() : "";
    const value = VIDEO_ASPECT_BY_NAME[key];
    if (value) return value;
    throw new FlowBatchProtocolError(`Unknown video aspect: ${String(aspect)}`);
  }
  function buildFlowBatchEnvelope(rpcId, inner) {
    return JSON.stringify([[[rpcId, JSON.stringify(inner), null, "generic"]]]);
  }
  function context(projectId) {
    return [null, SURFACE_ID, null, null, null, projectId, null, null, null, null, [FLOW_BATCH_CAPTCHA_SLOT, 1]];
  }
  function imageInput(mediaId, inputType) {
    return [mediaId, null, null, null, inputType];
  }
  function buildFlowImageRequest(options) {
    const idFactory = options.idFactory ?? defaultIdFactory;
    const inputs = [];
    if (options.baseMediaId) inputs.push(imageInput(options.baseMediaId, BASE_TYPE_IMAGE));
    for (const mediaId of options.referenceMediaIds ?? []) {
      if (mediaId && mediaId !== options.baseMediaId) inputs.push(imageInput(mediaId, REF_TYPE_IMAGE));
    }
    const item = [
      null,
      null,
      inputs.length ? inputs : null,
      options.seed ?? Math.floor(Math.random() * 1e9) + 1,
      resolveFlowImageAspect(options.aspect ?? "1:1"),
      resolveFlowImageModel(options.model),
      null,
      context(options.projectId),
      [[[options.prompt]]],
      null,
      null,
      null,
      idFactory(),
      idFactory()
    ];
    return buildFlowBatchEnvelope(FLOW_BATCH_RPC.GENERATE_IMAGE, [
      null,
      [item],
      1,
      context(options.projectId),
      [idFactory()]
    ]);
  }
  function buildFlowFirstFrameVideoRequest(options) {
    const idFactory = options.idFactory ?? defaultIdFactory;
    const request = [
      [null, null, [[[options.prompt]]]],
      options.model,
      resolveFlowVideoAspect(options.aspect ?? "16:9"),
      null,
      [null, options.sourceMediaId, null, null, null, options.crop ?? FULL_FRAME_CROP],
      [null, null, null, null, idFactory(), idFactory()]
    ];
    return buildFlowBatchEnvelope(FLOW_BATCH_RPC.GENERATE_VIDEO, [
      [request],
      context(options.projectId),
      [idFactory(), 2]
    ]);
  }
  function buildFlowTextVideoRequest(options) {
    const idFactory = options.idFactory ?? defaultIdFactory;
    const request = [
      [null, null, [[[options.prompt]]]],
      options.model,
      resolveFlowVideoAspect(options.aspect ?? "16:9"),
      null,
      [null, null, null, null, idFactory(), idFactory()]
    ];
    return buildFlowBatchEnvelope(FLOW_BATCH_RPC.GENERATE_VIDEO_TEXT, [
      [request],
      context(options.projectId),
      [idFactory(), 1]
    ]);
  }
  function buildFlowFirstLastVideoRequest(options) {
    const idFactory = options.idFactory ?? defaultIdFactory;
    const request = [
      [null, null, [[[options.prompt]]]],
      options.model,
      resolveFlowVideoAspect(options.aspect ?? "16:9"),
      null,
      [null, options.startMediaId, null, null, null, options.startCrop ?? FULL_FRAME_CROP],
      [null, options.endMediaId, null, null, null, options.endCrop ?? FULL_FRAME_CROP],
      [null, null, null, null, idFactory(), idFactory()]
    ];
    return buildFlowBatchEnvelope(FLOW_BATCH_RPC.GENERATE_VIDEO_FIRST_LAST, [
      [request],
      context(options.projectId),
      [idFactory(), 2]
    ]);
  }
  function buildFlowReferenceVideoRequest(options) {
    const refs = options.referenceMediaIds.filter(Boolean);
    if (!refs.length) throw new FlowBatchProtocolError("Reference video requires at least one image.");
    const idFactory = options.idFactory ?? defaultIdFactory;
    const request = [
      [null, null, [[[options.prompt]]]],
      refs.map((mediaId) => [null, mediaId]),
      options.model,
      resolveFlowVideoAspect(options.aspect ?? "16:9"),
      null,
      [null, null, null, null, idFactory(), idFactory()]
    ];
    return buildFlowBatchEnvelope(FLOW_BATCH_RPC.GENERATE_VIDEO_REFERENCES, [
      [request],
      context(options.projectId),
      [idFactory(), 2]
    ]);
  }
  function buildFlowOperationRequest(operationId) {
    return buildFlowBatchEnvelope(FLOW_BATCH_RPC.OPERATION, [null, null, [[operationId]]]);
  }
  function buildFlowProjectMediaRequest(projectId) {
    return buildFlowBatchEnvelope(FLOW_BATCH_RPC.PROJECT_MEDIA, [`projects/${projectId}`, null, null, null, [1]]);
  }
  function buildFlowMediaRequest(mediaId) {
    return buildFlowBatchEnvelope(FLOW_BATCH_RPC.MEDIA, [mediaId]);
  }
  function walkStrings(node) {
    const out = [];
    const stack = [node];
    while (stack.length) {
      const current = stack.pop();
      if (typeof current === "string") {
        out.push(current);
      } else if (Array.isArray(current)) {
        for (let i = current.length - 1; i >= 0; i -= 1) {
          stack.push(current[i]);
        }
      }
    }
    return out;
  }
  function walkLists(node) {
    const out = [];
    const stack = [node];
    while (stack.length) {
      const current = stack.pop();
      if (!Array.isArray(current)) continue;
      out.push(current);
      for (let i = current.length - 1; i >= 0; i -= 1) {
        if (Array.isArray(current[i])) {
          stack.push(current[i]);
        }
      }
    }
    return out;
  }
  function parseFlowBatchEnvelope(text) {
    if (!text) return [];
    const firstNewline = text.indexOf("\n");
    const body = text.startsWith(")]}'") && firstNewline >= 0 ? text.slice(firstNewline + 1) : text;
    const results = [];
    let index = 0;
    while (index < body.length) {
      const start = body.indexOf("[", index);
      if (start < 0) break;
      let parsed = null;
      let consumedEnd = -1;
      let probe = body.indexOf("\n", start);
      while (probe >= 0) {
        const candidate = body.slice(start, probe).trim();
        if (!candidate.endsWith("]")) {
          probe = body.indexOf("\n", probe + 1);
          continue;
        }
        try {
          parsed = JSON.parse(candidate);
          consumedEnd = probe + 1;
          break;
        } catch {
          probe = body.indexOf("\n", probe + 1);
        }
      }
      if (consumedEnd < 0) {
        const candidate = body.slice(start).trim();
        if (candidate.endsWith("]")) {
          try {
            parsed = JSON.parse(candidate);
            consumedEnd = body.length;
          } catch {
            index = start + 1;
            continue;
          }
        } else {
          index = start + 1;
          continue;
        }
      }
      index = consumedEnd;
      if (!Array.isArray(parsed)) continue;
      for (const entry of parsed) {
        if (!Array.isArray(entry) || entry[0] !== "wrb.fr") continue;
        const rpcId = typeof entry[1] === "string" ? entry[1] : "?";
        const payload = entry[2];
        if (payload == null) {
          results.push({ rpcId, data: null, error: entry[5] ?? true });
          continue;
        }
        if (typeof payload === "string") {
          try {
            results.push({ rpcId, data: JSON.parse(payload) });
          } catch {
            results.push({ rpcId, data: payload });
          }
        } else {
          results.push({ rpcId, data: payload });
        }
      }
    }
    return results;
  }
  function firstFlowBatchPayload(text, rpcId) {
    const result = parseFlowBatchEnvelope(text).find((candidate) => candidate.rpcId === rpcId);
    if (!result) throw new FlowBatchProtocolError(`No ${rpcId} envelope in response`);
    if (result.error !== void 0) throw new FlowBatchRpcError(rpcId, result.error);
    return result.data;
  }
  function readFlowGeneratedImages(payload) {
    const indexById = /* @__PURE__ */ new Map();
    const result = [];
    for (const value of walkStrings(payload)) {
      const marker = `${FLOW_BATCH_MEDIA_HOST}/image/`;
      if (!value.startsWith("https://") || !value.includes(marker)) continue;
      const rawTail = value.split(marker, 2)[1]?.split(/[?#]/, 1)[0];
      const mediaId = rawTail?.split("=", 1)[0];
      if (!mediaId) continue;
      const existingIdx = indexById.get(mediaId);
      if (existingIdx === void 0) {
        indexById.set(mediaId, result.length);
        result.push({ mediaId, url: value });
      } else if (!result[existingIdx].url.includes("?") && value.includes("?")) {
        result[existingIdx] = { mediaId, url: value };
      }
    }
    return result;
  }
  function readFlowTextVideoSubmit(payload) {
    const root = Array.isArray(payload) ? payload : [];
    const records = Array.isArray(root[3]) ? root[3] : [];
    const record = Array.isArray(records[0]) ? records[0] : null;
    if (!record || typeof record[0] !== "string" || !record[0]) {
      throw new FlowBatchProtocolError("Text-video submit carried no media id.");
    }
    return {
      mediaId: record[0],
      projectId: typeof record[1] === "string" ? record[1] : void 0,
      workflowId: typeof record[2] === "string" ? record[2] : record[0],
      status: typeof record[3] === "string" ? record[3] : void 0
    };
  }
  function readFlowOperation(payload) {
    const root = Array.isArray(payload) ? payload : [];
    const records = Array.isArray(root[2]) ? root[2] : [];
    const record = Array.isArray(records[0]) ? records[0] : null;
    if (!record || typeof record[0] !== "string") {
      throw new FlowBatchProtocolError("Operation payload carried no operation id");
    }
    let error;
    const detail = record[5];
    if (Array.isArray(detail) && Array.isArray(detail[8]) && detail[8][0] === 4) {
      error = walkStrings(detail[8])[0] ?? "operation complaint";
    }
    return {
      operationId: record[0],
      projectId: typeof record[1] === "string" ? record[1] : void 0,
      status: typeof record[3] === "string" ? record[3] : void 0,
      error
    };
  }
  function findFlowAssetDetailByKey(payload, targetId) {
    for (const node of walkLists(payload)) {
      if (node.length < 4 || node[0] !== targetId || !Array.isArray(node[3])) continue;
      const detail = node[3];
      if (typeof detail[4] === "string") return detail[4];
    }
    return void 0;
  }
  function findFlowMediaId(payload, operationId) {
    return findFlowAssetDetailByKey(payload, operationId);
  }
  function findFlowVideoAssetId(payload, workflowMediaId) {
    return findFlowAssetDetailByKey(payload, workflowMediaId);
  }
  var MEDIA_SLOT_RE = /null,null,\\?"([0-9a-fA-F-]{36})\\?"/;
  function findFlowMediaIdInText(text, operationId) {
    const start = text.indexOf(operationId);
    if (start < 0) return void 0;
    return MEDIA_SLOT_RE.exec(text.slice(start, start + 800))?.[1];
  }
  function readFlowMediaUrls(payload, mediaId) {
    const result = { mediaId };
    let asbFallback;
    let cdnFallback;
    for (const value of walkStrings(payload)) {
      if (/^\/(?:u\/\d+\/)?asb\/\S+/i.test(value)) {
        if (!asbFallback) asbFallback = `https://flow.google.com${value}`;
        continue;
      }
      if (!value.startsWith("https://")) continue;
      if (value.includes(`${FLOW_BATCH_MEDIA_HOST}/video/`)) {
        if (!result.video || !result.video.includes("?") && value.includes("?")) {
          result.video = value;
        }
      } else if (value.includes(`${FLOW_BATCH_MEDIA_HOST}/image/`)) {
        if (!result.image || !result.image.includes("?") && value.includes("?")) {
          result.image = value;
        }
      } else if (!asbFallback && /^https:\/\/(?:flow\.google\.com|[a-z0-9-]+\.googleusercontent\.com)\/(?:u\/\d+\/)?asb\/\S+/i.test(value)) {
        asbFallback = value;
      } else if (!cdnFallback && /^https:\/\/(?:[a-z0-9-]+\.googleusercontent\.com|storage\.googleapis\.com)\/\S+/i.test(value) && !/\/video\//i.test(value)) {
        cdnFallback = value;
      }
    }
    const preferredFallback = asbFallback ?? cdnFallback;
    if (preferredFallback && (!result.image || !result.image.includes("?"))) {
      result.image = preferredFallback;
    }
    return result;
  }

  // src/adapters/google-flow/batch/FlowBatchPolling.ts
  var MAX_TRACKED_OPERATIONS = 512;
  function setBounded(map, key, value, maxEntries = MAX_TRACKED_OPERATIONS) {
    if (!map.has(key) && map.size >= maxEntries) {
      const oldest = map.keys().next().value;
      if (oldest !== void 0) map.delete(oldest);
    }
    map.set(key, value);
  }
  var FlowBatchVideoPoller = class {
    constructor(executor) {
      this.executor = executor;
    }
    operationProjects = /* @__PURE__ */ new Map();
    operationMedia = /* @__PURE__ */ new Map();
    operationPolls = /* @__PURE__ */ new Map();
    rememberOperation(operationId, projectId) {
      if (!operationId) return;
      setBounded(this.operationProjects, operationId, projectId);
    }
    async pollMedia(mediaId, projectId, expectedType) {
      let direct;
      try {
        direct = await this.readMedia(mediaId);
      } catch (error) {
        if (expectedType === "IMAGE") {
          const imgFallback = await this.resolveImageViaListing(mediaId, projectId);
          if (imgFallback?.image) {
            return {
              status: "SUCCESSFUL",
              projectId,
              mediaId,
              mediaType: "IMAGE",
              url: imgFallback.image,
              posterUrl: imgFallback.image
            };
          }
        }
        const fallback = await this.resolveVideoViaListing(mediaId, projectId);
        if (fallback) {
          return {
            status: "SUCCESSFUL",
            projectId,
            mediaId,
            mediaType: "VIDEO",
            url: fallback.video,
            posterUrl: fallback.image
          };
        }
        throw error;
      }
      if (direct.video) {
        return {
          status: "SUCCESSFUL",
          projectId,
          mediaId,
          mediaType: "VIDEO",
          url: direct.video,
          posterUrl: direct.image
        };
      }
      if (expectedType === "IMAGE") {
        const isBareUnsignedFlowImage = Boolean(
          direct.image && direct.image.startsWith("https://flow-content.google/image/") && !direct.image.includes("?")
        );
        if (!direct.image || isBareUnsignedFlowImage) {
          const imgFallback = await this.resolveImageViaListing(mediaId, projectId);
          if (imgFallback?.image) {
            return {
              status: "SUCCESSFUL",
              projectId,
              mediaId,
              mediaType: "IMAGE",
              url: imgFallback.image,
              posterUrl: imgFallback.image
            };
          }
        }
        if (direct.image) {
          return {
            status: "SUCCESSFUL",
            projectId,
            mediaId,
            mediaType: "IMAGE",
            url: direct.image,
            posterUrl: direct.image
          };
        }
      }
      return {
        status: "PENDING",
        projectId,
        mediaId,
        posterUrl: direct.image
      };
    }
    async readMedia(id) {
      const raw = await this.executor.run(
        FLOW_BATCH_RPC.MEDIA,
        buildFlowMediaRequest(id)
      );
      const payload = firstFlowBatchPayload(raw, FLOW_BATCH_RPC.MEDIA);
      return readFlowMediaUrls(payload, id);
    }
    async resolveImageViaListing(mediaId, projectId) {
      if (!projectId) return void 0;
      try {
        const raw = await this.executor.run(
          FLOW_BATCH_RPC.PROJECT_MEDIA,
          buildFlowProjectMediaRequest(projectId)
        );
        const listing = firstFlowBatchPayload(raw, FLOW_BATCH_RPC.PROJECT_MEDIA);
        if (!Array.isArray(listing)) return void 0;
        const targetLower = mediaId.toLowerCase();
        const assets = Array.isArray(listing[2]) ? listing[2] : [];
        const exactRecord = assets.find(
          (rec) => Array.isArray(rec) && rec[1] === projectId && typeof rec[0] === "string" && rec[0].toLowerCase() === targetLower
        );
        if (exactRecord) {
          const secondaryId = typeof exactRecord[2] === "string" && /^[0-9a-f-]{36}$/i.test(exactRecord[2]) ? exactRecord[2] : void 0;
          if (secondaryId && secondaryId.toLowerCase() !== targetLower) {
            const secondaryUrls = await this.readMedia(secondaryId).catch(() => void 0);
            if (secondaryUrls?.image && (!secondaryUrls.image.startsWith("https://flow-content.google/image/") || secondaryUrls.image.includes("?"))) {
              return { mediaId, image: secondaryUrls.image };
            }
          }
          const fromRecord = readFlowMediaUrls(exactRecord, mediaId);
          if (fromRecord.image) return fromRecord;
        }
        const mappedAssetId = findFlowVideoAssetId(listing, mediaId);
        if (mappedAssetId && mappedAssetId.toLowerCase() !== targetLower) {
          const urls = await this.readMedia(mappedAssetId).catch(() => void 0);
          if (urls?.image) return { mediaId, image: urls.image };
        }
        return void 0;
      } catch {
        return void 0;
      }
    }
    /**
     * Single-shot video fallback: resolve the asset id for a workflow media id via
     * the Zzl0ze listing, then read the asset. Returns the urls only when a real
     * video URL is present; otherwise undefined (fail-closed, never fabricated).
     */
    async resolveVideoViaListing(mediaId, projectId) {
      if (!projectId) return void 0;
      let assetId;
      try {
        const raw = await this.executor.run(
          FLOW_BATCH_RPC.PROJECT_MEDIA,
          buildFlowProjectMediaRequest(projectId)
        );
        assetId = findFlowVideoAssetId(
          firstFlowBatchPayload(raw, FLOW_BATCH_RPC.PROJECT_MEDIA),
          mediaId
        );
      } catch {
        return void 0;
      }
      if (!assetId) return void 0;
      const urls = await this.readMedia(assetId);
      return urls.video ? urls : void 0;
    }
    async pollOperation(operationId, fallbackProjectId) {
      const cachedMediaId = this.operationMedia.get(operationId);
      if (cachedMediaId) {
        const result2 = await this.pollMedia(
          cachedMediaId,
          this.operationProjects.get(operationId) ?? fallbackProjectId
        );
        return { ...result2, operationId };
      }
      const round = (this.operationPolls.get(operationId) ?? 0) + 1;
      setBounded(this.operationPolls, operationId, round);
      let projectId = this.operationProjects.get(operationId) ?? fallbackProjectId;
      let complaint;
      let shouldConsultListing = round % 3 === 0;
      let operation;
      try {
        const raw = await this.executor.run(
          FLOW_BATCH_RPC.OPERATION,
          buildFlowOperationRequest(operationId)
        );
        operation = readFlowOperation(
          firstFlowBatchPayload(raw, FLOW_BATCH_RPC.OPERATION)
        );
      } catch {
        shouldConsultListing = true;
      }
      if (operation) {
        if (fallbackProjectId && operation.projectId && operation.projectId !== fallbackProjectId) {
          throw new FlowBatchProtocolError(
            `Operation ${operationId} belongs to project ${operation.projectId}, expected ${fallbackProjectId}`
          );
        }
        complaint = operation.error;
        projectId = operation.projectId ?? projectId;
        if (projectId) this.rememberOperation(operationId, projectId);
        shouldConsultListing = shouldConsultListing || operation.status === "CAE" || Boolean(operation.error);
      }
      if (!shouldConsultListing || !projectId) {
        return {
          status: "PENDING",
          operationId,
          projectId,
          complaint
        };
      }
      const mediaId = await this.findMediaId(operationId, projectId);
      if (!mediaId) {
        return {
          status: "PENDING",
          operationId,
          projectId,
          complaint
        };
      }
      setBounded(this.operationMedia, operationId, mediaId);
      this.operationPolls.delete(operationId);
      const result = await this.pollMedia(mediaId, projectId);
      return {
        ...result,
        operationId,
        complaint
      };
    }
    async findMediaId(operationId, projectId) {
      const raw = await this.executor.run(
        FLOW_BATCH_RPC.PROJECT_MEDIA,
        buildFlowProjectMediaRequest(projectId),
        { match: operationId }
      );
      const fromWindow = findFlowMediaIdInText(raw, operationId);
      if (fromWindow) return fromWindow;
      try {
        return findFlowMediaId(
          firstFlowBatchPayload(raw, FLOW_BATCH_RPC.PROJECT_MEDIA),
          operationId
        );
      } catch {
        return void 0;
      }
    }
  };

  // src/background/FlowBatchPageTransport.ts
  var FlowBatchPageTransportError = class extends Error {
    constructor(code, message, status) {
      super(message);
      this.code = code;
      this.status = status;
      this.name = "FlowBatchPageTransportError";
    }
  };
  async function runFlowBatchPageRpc(options) {
    const maxText = options.maxText ?? 32e6;
    const results = await chrome.scripting.executeScript({
      target: { tabId: options.tabId },
      world: "MAIN",
      args: [options.rpcId, options.fReq, options.match ?? null, maxText, FLOW_BATCH_PATH],
      func: async (rpcId, fReq, match, textLimit, batchPath) => {
        const page = globalThis;
        const wiz = page.WIZ_global_data ?? {};
        const at = wiz.SNlM0e;
        if (!at) return { error: "NO_AT_TOKEN" };
        const sid = wiz.FdrFJe ?? "";
        const bl = wiz.cfb2h ?? "";
        const reqId = Math.floor(Math.random() * 9e5) + 1e5;
        const sourcePath = location.pathname || "/";
        const language = (document.documentElement.lang || navigator.language || "en").split("-")[0];
        const accountPrefix = /^\/u\/\d+(?=\/|$)/.exec(sourcePath)?.[0] ?? "";
        const url = `${accountPrefix}${batchPath}?rpcids=${encodeURIComponent(rpcId)}&source-path=${encodeURIComponent(sourcePath)}&bl=${encodeURIComponent(bl)}&f.sid=${encodeURIComponent(sid)}&hl=${encodeURIComponent(language)}&_reqid=${reqId}&rt=c`;
        const response = await fetch(url, {
          method: "POST",
          credentials: "include",
          headers: {
            "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
            "x-same-domain": "1"
          },
          body: new URLSearchParams({ "f.req": fReq, at })
        });
        const text2 = await response.text();
        if (match) {
          const index = text2.indexOf(match);
          return {
            status: response.status,
            matched: index >= 0,
            text: index >= 0 ? text2.slice(index, index + 800) : ""
          };
        }
        return {
          status: response.status,
          text: text2.slice(0, textLimit)
        };
      }
    });
    const result = results?.[0]?.result;
    if (!result) {
      throw new FlowBatchPageTransportError(
        "NO_INJECTION_RESULT",
        "Flow batch RPC returned no MAIN-world injection result."
      );
    }
    if (result.error === "NO_AT_TOKEN") {
      throw new FlowBatchPageTransportError(
        "NO_AT_TOKEN",
        "The current Flow page has no WIZ at token. Reload the signed-in Flow project and retry."
      );
    }
    const status = result.status ?? 0;
    const text = result.text ?? "";
    if (status < 200 || status >= 300) {
      throw new FlowBatchPageTransportError(
        "BATCH_HTTP_ERROR",
        `Flow batch RPC ${options.rpcId} returned HTTP ${status}.`,
        status
      );
    }
    return {
      status,
      text,
      matched: result.matched
    };
  }

  // src/background/swBatchGenerate.ts
  var FLOW_BATCH_IMAGE_SUBMIT_OFFSETS_MS = [0, 500, 1500, 2500];
  var T2I_DIAGNOSTIC_CODES = /* @__PURE__ */ new Set([
    "PROVIDER_ERROR",
    "BATCH_PROTOCOL_ERROR",
    "BATCH_RPC_UNAVAILABLE",
    "BATCH_HTTP_ERROR",
    "NO_AT_TOKEN",
    "NO_INJECTION_RESULT",
    "BATCH_OUTCOME_UNKNOWN",
    "CAPTCHA_REQUIRED",
    "CANCELLED",
    "AUTH_EXPIRED",
    "NO_FLOW_TAB",
    "INVALID_INPUT",
    // Flow UI collection outcomes.
    "BATCH_PARTIAL_RESULT",
    "MEDIA_FAILED",
    "TIMEOUT",
    "UI_NOT_READY",
    "PROJECT_MISMATCH",
    "FLOW_TAB_LOST"
  ]);
  var T2I_UI_STAGES = /* @__PURE__ */ new Set(["preflight", "submit", "attribution", "returned"]);
  var SLOT_TYPES = /* @__PURE__ */ new Set(["null", "array", "object", "string", "number", "boolean", "undefined"]);
  var IMAGE_MODEL_WIRE_RE = /^[A-Z][A-Z0-9_]{1,95}$/;
  var safeInt = (value) => Number.isInteger(value) ? value : null;
  var safeSlotTypes = (value, max) => (Array.isArray(value) ? value.slice(0, max) : []).map((slot) => SLOT_TYPES.has(String(slot)) ? String(slot) : "unknown");
  function sanitizeRequestShapes(value) {
    return (Array.isArray(value) ? value.slice(0, 4) : []).map((raw) => {
      const shape = raw && typeof raw === "object" ? raw : {};
      return {
        itemCount: safeInt(shape.itemCount) ?? 0,
        innerSlotTypes: safeSlotTypes(shape.innerSlotTypes, 12),
        items: (Array.isArray(shape.items) ? shape.items.slice(0, 8) : []).map((item) => ({
          slotTypes: safeSlotTypes(item?.slotTypes, 20),
          aspect: safeInt(item?.aspect),
          model: typeof item?.model === "string" && IMAGE_MODEL_WIRE_RE.test(item.model) && item.model.length <= 32 ? item.model : null,
          surface: safeInt(item?.surface),
          hasReferences: item?.hasReferences === true,
          captchaSlotTypes: safeSlotTypes(item?.captchaSlotTypes, 4)
        }))
      };
    });
  }
  var T2I_DIAGNOSTIC_REASONS = /* @__PURE__ */ new Set([
    "BATCH_RPC_ERROR",
    "BATCH_PROTOCOL_ERROR",
    "BATCH_RPC_UNAVAILABLE",
    "BATCH_HTTP_ERROR",
    "NO_AT_TOKEN",
    "NO_INJECTION_RESULT",
    "PUBLIC_ERROR_UNUSUAL_ACTIVITY"
  ]);
  var T2I_DIAGNOSTIC_STAGES = /* @__PURE__ */ new Set(["offset", "captcha", "request", "response", "returned"]);
  var MEDIA_UUID_RE2 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var safeMediaId = (value) => typeof value === "string" && MEDIA_UUID_RE2.test(value) ? value : null;
  function sanitizeT2iBatchDiagnostic(record) {
    const base = {
      capability: "t2i",
      batchCount: Number.isInteger(record.batchCount) ? record.batchCount : 0,
      outcome: record.outcome === "SUCCEEDED" ? "SUCCEEDED" : "FAILED",
      returnedMediaIds: (record.returnedMediaIds ?? []).map(safeMediaId).filter((id) => id !== null),
      variants: (record.variants ?? []).map((variant, position) => ({
        index: Number.isInteger(variant.index) ? variant.index : position,
        stage: T2I_DIAGNOSTIC_STAGES.has(variant.stage) ? variant.stage : "offset",
        ok: variant.ok === true,
        mediaId: safeMediaId(variant.mediaId),
        code: variant.code === null ? null : T2I_DIAGNOSTIC_CODES.has(String(variant.code)) ? String(variant.code) : "UNKNOWN",
        reason: typeof variant.reason === "string" && T2I_DIAGNOSTIC_REASONS.has(variant.reason) ? variant.reason : null,
        rpcPrimaryCode: Number.isInteger(variant.rpcPrimaryCode) ? variant.rpcPrimaryCode : null
      })),
      at: typeof record.at === "string" ? record.at : (/* @__PURE__ */ new Date()).toISOString()
    };
    if (record.transport !== "FLOW_UI") return { ...base, transport: "BATCH_RPC" };
    return {
      ...base,
      transport: "FLOW_UI",
      uiStage: record.uiStage && T2I_UI_STAGES.has(record.uiStage) ? record.uiStage : "preflight",
      rpcCount: safeInt(record.rpcCount) ?? 0,
      matchedCount: safeInt(record.matchedCount) ?? 0,
      code: record.code === null || record.code === void 0 ? null : T2I_DIAGNOSTIC_CODES.has(String(record.code)) ? String(record.code) : "UNKNOWN",
      reason: typeof record.reason === "string" && (T2I_DIAGNOSTIC_REASONS.has(record.reason) || COLLECTION_REASONS.has(record.reason)) ? record.reason : null,
      rpcErrorCodes: (Array.isArray(record.rpcErrorCodes) ? record.rpcErrorCodes.slice(0, 8) : []).filter((code) => Number.isInteger(code)),
      requestShapes: sanitizeRequestShapes(record.requestShapes)
    };
  }
  var COLLECTION_REASONS = /* @__PURE__ */ new Set([
    "TOO_MANY_REQUESTS",
    "TOO_MANY_MATCHES",
    "ID_IN_MULTIPLE_RESPONSES",
    "UNVERIFIED_REQUEST",
    "MATCH_WITHOUT_RESPONSE"
  ]);
  function recordT2iBatchDiagnostic(record) {
    try {
      void chrome.storage.local.set({ "flowgraph.debug.lastT2iBatch": sanitizeT2iBatchDiagnostic(record) });
    } catch {
    }
  }
  function rpcPrimaryCodeOf(error) {
    if (!(error instanceof FlowBatchRpcError)) return null;
    const detail = error.detail;
    if (Number.isInteger(detail)) return detail;
    return Array.isArray(detail) && Number.isInteger(detail[0]) ? detail[0] : null;
  }
  function recordBatchDiagnostic(capability, error) {
    try {
      const allowedCapabilities = /* @__PURE__ */ new Set(["t2v", "i2v", "interpolation", "reference"]);
      const allowedCodes = /* @__PURE__ */ new Set([
        "PROVIDER_ERROR",
        "BATCH_PROTOCOL_ERROR",
        "BATCH_RPC_UNAVAILABLE",
        "BATCH_HTTP_ERROR",
        "NO_AT_TOKEN",
        "NO_INJECTION_RESULT",
        "BATCH_OUTCOME_UNKNOWN"
      ]);
      const safeCapability = allowedCapabilities.has(capability) ? capability : "UNKNOWN";
      const candidateCode = String(error.code ?? "UNKNOWN");
      const safeCode = allowedCodes.has(candidateCode) ? candidateCode : "UNKNOWN";
      const reason = "reason" in error && typeof error.reason === "string" && [
        "BATCH_RPC_ERROR",
        "BATCH_PROTOCOL_ERROR",
        "BATCH_RPC_UNAVAILABLE",
        "BATCH_HTTP_ERROR",
        "NO_AT_TOKEN",
        "NO_INJECTION_RESULT"
      ].includes(error.reason) ? error.reason : void 0;
      void chrome.storage.local.set({
        "flowgraph.debug.lastBatchError": {
          capability: safeCapability,
          code: safeCode,
          ...reason ? { reason } : {},
          at: (/* @__PURE__ */ new Date()).toISOString()
        }
      });
    } catch {
    }
  }
  function toFlowBatchBridgeError(error) {
    if (error instanceof FlowBatchPageTransportError) {
      return bridgeError(error.code, error.message, error.code === "NO_AT_TOKEN");
    }
    if (error instanceof FlowBatchProtocolError) {
      return bridgeError("BATCH_PROTOCOL_ERROR", error.message, false);
    }
    if (error instanceof FlowBatchRpcError) {
      const unusual = String(JSON.stringify(error.detail)).includes("PUBLIC_ERROR_UNUSUAL_ACTIVITY");
      const err = bridgeError("PROVIDER_ERROR", unusual ? "PUBLIC_ERROR_UNUSUAL_ACTIVITY: Google Flow refused the batch request; inspect Flow before retrying." : "BATCH_RPC_ERROR: Google Flow returned an RPC error; inspect Flow before retrying.", false);
      err.reason = unusual ? "PUBLIC_ERROR_UNUSUAL_ACTIVITY" : "BATCH_RPC_ERROR";
      return err;
    }
    if (typeof error === "object" && error !== null && "code" in error) {
      return error;
    }
    return bridgeError("BATCH_OUTCOME_UNKNOWN", error instanceof Error ? error.message : String(error), false);
  }
  function toCaptchaStageError(error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : void 0;
    const preSubmit = error instanceof BridgeTimeoutError || code === "CAPTCHA_REQUIRED" || code === void 0;
    if (!preSubmit) return error;
    const detail = error instanceof BridgeTimeoutError ? "timed out" : code === "CAPTCHA_REQUIRED" ? "not available" : "failed";
    return bridgeError("BATCH_RPC_UNAVAILABLE", `BATCH_RPC_UNAVAILABLE: reCAPTCHA token ${detail} before submit; nothing was sent.`, true);
  }
  async function waitForBatchOffset(ms, requestId) {
    if (ms <= 0) return;
    if (requestId) {
      await waitWhileNotAborted(ms, requestId);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
  function assertSingleBatchVideoSettingsSupported(payload, label) {
    const count = Math.max(1, Math.floor(payload.batchCount ?? 1));
    if (count > 1) {
      throw bridgeError(
        "BATCH_RPC_UNAVAILABLE",
        `${label} batch transport currently preserves x1 only; requested x${count} must use the verified Flow UI path.`,
        true
      );
    }
    if (payload.seed !== void 0) {
      throw bridgeError(
        "BATCH_RPC_UNAVAILABLE",
        `${label} batch capture does not prove a seed slot; explicit seed must use the verified Flow UI path.`,
        true
      );
    }
    const resolution = String(payload.targetResolution ?? "").trim().toLowerCase();
    if (resolution && resolution !== "720p") {
      throw bridgeError(
        "BATCH_RPC_UNAVAILABLE",
        `${label} batch transport is enabled only for captured 720p/default payloads; requested ${payload.targetResolution} must use the verified Flow UI path.`,
        true
      );
    }
  }
  function createFlowBatchGenerate(deps3) {
    const batchCaptchaToken = async (projectId, action) => {
      try {
        return await deps3.recaptchaToken(projectId, action);
      } catch (error) {
        throw toCaptchaStageError(error);
      }
    };
    const flowBatchPollers = /* @__PURE__ */ new Map();
    const activeBatchPolls = /* @__PURE__ */ new Set();
    const stoppedBatchMediaIds = /* @__PURE__ */ new Set();
    const stoppedBatchOperationIds = /* @__PURE__ */ new Set();
    const MAX_STOPPED_BATCH_TARGETS = 256;
    function addBoundedTarget(set, id) {
      if (!id) return;
      if (!set.has(id) && set.size >= MAX_STOPPED_BATCH_TARGETS) {
        const oldest = set.values().next().value;
        if (oldest !== void 0) set.delete(oldest);
      }
      set.add(id);
    }
    function stopBatchPolling(filter) {
      if (filter?.mediaId) addBoundedTarget(stoppedBatchMediaIds, filter.mediaId);
      if (filter?.operationId) addBoundedTarget(stoppedBatchOperationIds, filter.operationId);
      let stoppedCount = 0;
      const hasSpecificId = Boolean(filter?.requestId || filter?.mediaId || filter?.operationId);
      for (const poll of [...activeBatchPolls]) {
        const matches = !filter || Boolean(filter.requestId) && poll.requestId === filter.requestId || Boolean(filter.mediaId) && poll.mediaId === filter.mediaId || Boolean(filter.operationId) && poll.operationId === filter.operationId || !hasSpecificId && filter.tabId !== void 0 && poll.tabId === filter.tabId || !hasSpecificId && Boolean(filter.projectId) && poll.projectId === filter.projectId;
        if (!matches) continue;
        poll.stopped = true;
        addBoundedTarget(stoppedBatchOperationIds, poll.operationId);
        addBoundedTarget(stoppedBatchMediaIds, poll.mediaId);
        activeBatchPolls.delete(poll);
        stoppedCount += 1;
      }
      if (filter?.tabId !== void 0 && !hasSpecificId) {
        flowBatchPollers.delete(filter.tabId);
      }
      return stoppedCount;
    }
    async function abortWithRecordedBatchDetails(requestId, projectId, details) {
      try {
        throwIfGenerationAborted(requestId);
        if (details.stopped || details.mediaId && stoppedBatchMediaIds.has(details.mediaId) || details.operationId && stoppedBatchOperationIds.has(details.operationId)) {
          throw generationAbortedError();
        }
      } catch (error) {
        stopBatchPolling({
          requestId,
          projectId,
          mediaId: details.mediaId,
          operationId: details.operationId
        });
        if (details.mediaId && deps3.cancelMedia) {
          const canCancel = requestId ? claimGenerationMediaCancellation(requestId, details.mediaId) : true;
          if (canCancel) {
            await deps3.cancelMedia(projectId, details.mediaId).catch(() => void 0);
          }
        }
        if (error && typeof error === "object") {
          Object.assign(error, {
            ...details.mediaId ? { mediaId: details.mediaId } : {},
            ...details.operationId ? { operationId: details.operationId } : {}
          });
        }
        throw error;
      }
    }
    function flowBatchPollerForTab(tabId) {
      const existing = flowBatchPollers.get(tabId);
      if (existing) return existing;
      const created = new FlowBatchVideoPoller({
        run: async (rpcId, fReq, options) => (await runFlowBatchPageRpc({
          tabId,
          rpcId,
          fReq,
          match: options?.match
        })).text
      });
      flowBatchPollers.set(tabId, created);
      return created;
    }
    async function submitFlowBatchImageVariant(tabId, payload, variantIndex, launchOffsetMs, requestId, trace) {
      const mark = (stage) => {
        if (trace) trace.stage = stage;
      };
      mark("offset");
      if (deps3.pacer) {
        if (variantIndex > 0) {
          await deps3.pacer.waitTurn(() => throwIfGenerationAborted(requestId));
        } else {
          deps3.pacer.admissionCheck()();
        }
      } else {
        await waitForBatchOffset(launchOffsetMs, requestId);
      }
      throwIfGenerationAborted(requestId);
      mark("captcha");
      const captchaToken = await batchCaptchaToken(payload.projectId, FLOW_BATCH_CAPTCHA_ACTION.IMAGE);
      throwIfGenerationAborted(requestId);
      mark("request");
      const seed = payload.seed !== void 0 ? payload.seed + variantIndex * 9973 : void 0;
      const fReq = buildFlowImageRequest({
        prompt: payload.prompt ?? "",
        projectId: payload.projectId,
        model: payload.modelKey,
        aspect: payload.aspectRatio ?? "16:9",
        seed,
        referenceMediaIds: (payload.imageRefs ?? []).map((reference) => reference.mediaId)
      }).split(FLOW_BATCH_CAPTCHA_SLOT).join(captchaToken);
      let result;
      try {
        deps3.pacer?.admissionCheck()();
        if (deps3.pacer) await deps3.pacer.recordSubmit();
        result = await timeoutable(
          runFlowBatchPageRpc({
            tabId,
            rpcId: FLOW_BATCH_RPC.GENERATE_IMAGE,
            fReq
          }),
          12e4
        );
        mark("response");
        const providerPayload = firstFlowBatchPayload(result.text, FLOW_BATCH_RPC.GENERATE_IMAGE);
        const generated = readFlowGeneratedImages(providerPayload);
        if (generated.length !== 1) {
          throw new FlowBatchProtocolError(
            generated.length === 0 ? "Image generation returned no flow-content.google image URL." : `Image generation returned ambiguous multiple media identities for one variant (${generated.length}).`
          );
        }
        if (trace) trace.mediaId = generated[0].mediaId;
        deps3.emitGenerateProgress(requestId, generated[0].mediaId);
        if (requestId && deps3.cancelMedia) {
          try {
            throwIfGenerationAborted(requestId);
          } catch (error) {
            if (claimGenerationMediaCancellation(requestId, generated[0].mediaId)) {
              await deps3.cancelMedia(payload.projectId, generated[0].mediaId).catch(() => void 0);
            }
            throw error;
          }
        } else {
          throwIfGenerationAborted(requestId);
        }
        mark("returned");
        return generated[0];
      } catch (error) {
        if (deps3.pacer) await deps3.pacer.observeError(toFlowBatchBridgeError(error));
        throw error;
      }
    }
    async function waitForFlowBatchOperationMedia(tabId, operationId, projectId, requestId) {
      const poller = flowBatchPollerForTab(tabId);
      poller.rememberOperation(operationId, projectId);
      await abortWithRecordedBatchDetails(requestId, projectId, { operationId });
      const pollEntry = {
        tabId,
        projectId,
        requestId,
        operationId,
        stopped: false
      };
      activeBatchPolls.add(pollEntry);
      const deadline = Date.now() + MEDIA_WAIT_VIDEO_MS;
      let complaint = "";
      try {
        while (Date.now() <= deadline) {
          await abortWithRecordedBatchDetails(requestId, projectId, {
            operationId,
            mediaId: pollEntry.mediaId,
            stopped: pollEntry.stopped
          });
          const result = await poller.pollOperation(operationId, projectId);
          complaint = result.complaint ?? complaint;
          if (result.mediaId) {
            pollEntry.mediaId = result.mediaId;
            deps3.emitGenerateProgress(requestId, result.mediaId);
            await abortWithRecordedBatchDetails(requestId, projectId, {
              operationId,
              mediaId: result.mediaId,
              stopped: pollEntry.stopped
            });
            return {
              mediaId: result.mediaId,
              previewUrl: result.url
            };
          }
          const sleepDeadline = Date.now() + 3e3;
          while (Date.now() < sleepDeadline) {
            await abortWithRecordedBatchDetails(requestId, projectId, {
              operationId,
              mediaId: pollEntry.mediaId,
              stopped: pollEntry.stopped
            });
            const slice = Math.min(200, sleepDeadline - Date.now());
            if (slice <= 0) break;
            await waitForBatchOffset(slice, requestId).catch(async (err) => {
              await abortWithRecordedBatchDetails(requestId, projectId, {
                operationId,
                mediaId: pollEntry.mediaId,
                stopped: true
              });
              throw err;
            });
          }
        }
      } finally {
        activeBatchPolls.delete(pollEntry);
      }
      throw bridgeError(
        "TIMEOUT",
        `Flow batch operation ${operationId} did not expose a media id before the video deadline${complaint ? `: ${complaint}` : "."}`,
        true
      );
    }
    async function completeOperationBackedBatchVideo(tabId, payload, rpcId, responseText, requestId) {
      const operation = readFlowOperation(firstFlowBatchPayload(responseText, rpcId));
      const effectiveProjectId = operation.projectId ?? payload.projectId;
      flowBatchPollerForTab(tabId).rememberOperation(operation.operationId, effectiveProjectId);
      deps3.recordBatchOperation?.(requestId, effectiveProjectId, operation.operationId);
      const media = await waitForFlowBatchOperationMedia(
        tabId,
        operation.operationId,
        effectiveProjectId,
        requestId
      );
      return deps3.completeGenerate(requestId, {
        mediaId: media.mediaId,
        type: "VIDEO",
        projectId: effectiveProjectId,
        workflowId: operation.operationId,
        previewUrl: media.previewUrl
      }, payload.projectId);
    }
    async function generateT2iBatchVariants(payload, requestId) {
      const prompt = (payload.prompt ?? "").trim();
      if (!prompt) throw bridgeError("INVALID_INPUT", "Text-to-Image requires a non-empty prompt.", false);
      const tab = await deps3.findFlowTab(payload.projectId);
      if (!tab?.id) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
      const liveProjectId = projectIdFromUrl(tab.url ?? "");
      if (!liveProjectId || liveProjectId !== payload.projectId) {
        throw bridgeError(
          "PROJECT_MISMATCH",
          `Active Google Flow tab project (${liveProjectId || "none"}) does not match request projectId (${payload.projectId}).`,
          false
        );
      }
      const count = payload.batchCount ?? 1;
      if (!Number.isInteger(count) || count < 1 || count > 4) {
        throw bridgeError("INVALID_INPUT", "Image batch count must be an integer from 1 to 4.", false);
      }
      const indices = Array.from({ length: count }, (_unused, index) => index);
      const traces = indices.map(() => ({ stage: "offset", mediaId: null }));
      const firstWave = await Promise.allSettled(
        indices.map((index) => submitFlowBatchImageVariant(
          tab.id,
          payload,
          index,
          FLOW_BATCH_IMAGE_SUBMIT_OFFSETS_MS[index] ?? 0,
          requestId,
          traces[index]
        ))
      );
      const failures = firstWave.filter(
        (result) => result.status === "rejected"
      );
      if (deps3.recordT2iBatchDiagnostic) {
        try {
          const variants = firstWave.map((result, index) => {
            if (result.status === "fulfilled") {
              return { index, stage: "returned", ok: true, mediaId: result.value.mediaId, code: null, reason: null, rpcPrimaryCode: null };
            }
            const mapped = toFlowBatchBridgeError(result.reason);
            return {
              index,
              stage: traces[index].stage,
              ok: false,
              mediaId: traces[index].mediaId,
              code: String(mapped.code ?? "BATCH_OUTCOME_UNKNOWN"),
              reason: mapped.reason ?? null,
              rpcPrimaryCode: rpcPrimaryCodeOf(result.reason)
            };
          });
          deps3.recordT2iBatchDiagnostic(sanitizeT2iBatchDiagnostic({
            capability: "t2i",
            batchCount: count,
            outcome: failures.length ? "FAILED" : "SUCCEEDED",
            returnedMediaIds: variants.map((variant) => variant.mediaId).filter((id) => Boolean(id)),
            variants,
            at: (/* @__PURE__ */ new Date()).toISOString()
          }));
        } catch {
        }
      }
      if (failures.length) {
        const unsafe = failures.find((result) => {
          const mapped = toFlowBatchBridgeError(result.reason);
          return !mayFallbackFromBatch(String(mapped.code ?? "BATCH_OUTCOME_UNKNOWN"), mapped.reason);
        });
        if (unsafe) throw unsafe.reason;
        if (failures.length !== firstWave.length) {
          throw bridgeError("BATCH_PARTIAL_RESULT", "Image batch had a partial outcome; inspect Flow before any retry.", false);
        }
        throw failures[0].reason;
      }
      const images = firstWave.map((result) => result.value);
      if (images.length !== count || new Set(images.map((image) => image.mediaId)).size !== count) {
        throw bridgeError("BATCH_PROTOCOL_ERROR", "Image batch returned duplicate or missing media identities.", false);
      }
      return images.map((image) => ({
        mediaId: image.mediaId,
        type: "IMAGE",
        projectId: payload.projectId,
        previewUrl: image.url,
        mimeType: "image/jpeg"
      }));
    }
    async function generateT2iViaBatch(payload, requestId) {
      if (payload.batchCount !== void 0 && payload.batchCount !== 1) {
        throw bridgeError("INVALID_INPUT", "BATCH_OUTPUT_NOT_SUPPORTED: scalar image result requires x1.", false);
      }
      const images = await generateT2iBatchVariants(payload, requestId);
      return deps3.completeGenerate(requestId, images[0], payload.projectId);
    }
    async function generateT2vViaBatch(payload, requestId) {
      const prompt = (payload.prompt ?? "").trim();
      if (!prompt) throw bridgeError("INVALID_INPUT", "Text-to-Video requires a non-empty prompt.", false);
      assertSingleBatchVideoSettingsSupported(payload, "Omni Text-to-Video");
      const tab = await deps3.findFlowTab(payload.projectId);
      if (!tab?.id) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
      const liveProjectId = projectIdFromUrl(tab.url ?? "");
      if (!liveProjectId || liveProjectId !== payload.projectId) {
        throw bridgeError(
          "PROJECT_MISMATCH",
          `Active Google Flow tab project (${liveProjectId || "none"}) does not match request projectId (${payload.projectId}).`,
          false
        );
      }
      throwIfGenerationAborted(requestId);
      deps3.pacer?.admissionCheck()();
      const captchaToken = await batchCaptchaToken(payload.projectId, FLOW_BATCH_CAPTCHA_ACTION.VIDEO);
      throwIfGenerationAborted(requestId);
      const fReq = buildFlowTextVideoRequest({
        prompt,
        projectId: payload.projectId,
        model: payload.modelKey,
        aspect: payload.aspectRatio ?? "16:9"
      }).split(FLOW_BATCH_CAPTCHA_SLOT).join(captchaToken);
      let result;
      try {
        deps3.pacer?.admissionCheck()();
        if (deps3.pacer) await deps3.pacer.recordSubmit();
        result = await timeoutable(
          runFlowBatchPageRpc({
            tabId: tab.id,
            rpcId: FLOW_BATCH_RPC.GENERATE_VIDEO_TEXT,
            fReq
          }),
          12e4
        );
        const submitted = readFlowTextVideoSubmit(
          firstFlowBatchPayload(result.text, FLOW_BATCH_RPC.GENERATE_VIDEO_TEXT)
        );
        const effectiveProjectId = submitted.projectId ?? payload.projectId;
        deps3.emitGenerateProgress(requestId, submitted.mediaId);
        await abortWithRecordedBatchDetails(requestId, effectiveProjectId, {
          mediaId: submitted.mediaId,
          operationId: submitted.workflowId
        });
        return deps3.completeGenerate(requestId, {
          mediaId: submitted.mediaId,
          type: "VIDEO",
          projectId: effectiveProjectId,
          workflowId: submitted.workflowId
        }, payload.projectId);
      } catch (error) {
        if (deps3.pacer) await deps3.pacer.observeError(toFlowBatchBridgeError(error));
        throw error;
      }
    }
    async function generateI2vViaBatch(payload, requestId) {
      const prompt = (payload.prompt ?? "").trim();
      if (!prompt) throw bridgeError("INVALID_INPUT", "Image-to-Video requires a non-empty prompt.", false);
      if (!payload.startImage?.mediaId) {
        throw bridgeError("INVALID_INPUT", "Image-to-Video batch transport requires a start image mediaId.", false);
      }
      assertSingleBatchVideoSettingsSupported(payload, "Omni Image-to-Video");
      const tab = await deps3.findFlowTab(payload.projectId);
      if (!tab?.id) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
      const liveProjectId = projectIdFromUrl(tab.url ?? "");
      if (liveProjectId !== payload.projectId) {
        throw bridgeError(
          "PROJECT_MISMATCH",
          `Active Google Flow tab project (${liveProjectId || "none"}) does not match request projectId (${payload.projectId}).`,
          false
        );
      }
      throwIfGenerationAborted(requestId);
      deps3.pacer?.admissionCheck()();
      const captchaToken = await batchCaptchaToken(payload.projectId, FLOW_BATCH_CAPTCHA_ACTION.VIDEO);
      throwIfGenerationAborted(requestId);
      const fReq = buildFlowFirstFrameVideoRequest({
        prompt,
        projectId: payload.projectId,
        sourceMediaId: payload.startImage.mediaId,
        model: payload.modelKey,
        aspect: payload.aspectRatio ?? "16:9"
      }).split(FLOW_BATCH_CAPTCHA_SLOT).join(captchaToken);
      try {
        deps3.pacer?.admissionCheck()();
        if (deps3.pacer) await deps3.pacer.recordSubmit();
        const result = await timeoutable(
          runFlowBatchPageRpc({
            tabId: tab.id,
            rpcId: FLOW_BATCH_RPC.GENERATE_VIDEO,
            fReq
          }),
          12e4
        );
        return await completeOperationBackedBatchVideo(
          tab.id,
          payload,
          FLOW_BATCH_RPC.GENERATE_VIDEO,
          result.text,
          requestId
        );
      } catch (error) {
        if (deps3.pacer) await deps3.pacer.observeError(toFlowBatchBridgeError(error));
        throw error;
      }
    }
    async function generateInterpolationViaBatch(payload, requestId) {
      const prompt = (payload.prompt ?? "").trim();
      if (!prompt) throw bridgeError("INVALID_INPUT", "First+Last video requires a non-empty prompt.", false);
      if (!payload.startImage?.mediaId || !payload.endImage?.mediaId) {
        throw bridgeError("INVALID_INPUT", "First+Last batch transport requires both start and end image mediaIds.", false);
      }
      assertSingleBatchVideoSettingsSupported(payload, "Omni First+Last");
      const tab = await deps3.findFlowTab(payload.projectId);
      if (!tab?.id) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
      const liveProjectId = projectIdFromUrl(tab.url ?? "");
      if (liveProjectId !== payload.projectId) {
        throw bridgeError(
          "PROJECT_MISMATCH",
          `Active Google Flow tab project (${liveProjectId || "none"}) does not match request projectId (${payload.projectId}).`,
          false
        );
      }
      throwIfGenerationAborted(requestId);
      deps3.pacer?.admissionCheck()();
      const captchaToken = await batchCaptchaToken(payload.projectId, FLOW_BATCH_CAPTCHA_ACTION.VIDEO);
      throwIfGenerationAborted(requestId);
      const fReq = buildFlowFirstLastVideoRequest({
        prompt,
        projectId: payload.projectId,
        startMediaId: payload.startImage.mediaId,
        endMediaId: payload.endImage.mediaId,
        model: resolveFlowFirstLastModelKey(payload.modelKey),
        aspect: payload.aspectRatio ?? "16:9"
      }).split(FLOW_BATCH_CAPTCHA_SLOT).join(captchaToken);
      try {
        deps3.pacer?.admissionCheck()();
        if (deps3.pacer) await deps3.pacer.recordSubmit();
        const result = await timeoutable(
          runFlowBatchPageRpc({
            tabId: tab.id,
            rpcId: FLOW_BATCH_RPC.GENERATE_VIDEO_FIRST_LAST,
            fReq
          }),
          12e4
        );
        return await completeOperationBackedBatchVideo(
          tab.id,
          payload,
          FLOW_BATCH_RPC.GENERATE_VIDEO_FIRST_LAST,
          result.text,
          requestId
        );
      } catch (error) {
        if (deps3.pacer) await deps3.pacer.observeError(toFlowBatchBridgeError(error));
        throw error;
      }
    }
    async function generateReferenceVideoViaBatch(payload, requestId) {
      const prompt = (payload.prompt ?? "").trim();
      const referenceMediaIds = (payload.imageRefs ?? []).map((reference) => reference.mediaId).filter(Boolean);
      if (!prompt) throw bridgeError("INVALID_INPUT", "Reference Video requires a non-empty prompt.", false);
      if (!referenceMediaIds.length) {
        throw bridgeError("INVALID_INPUT", "Reference Video batch transport requires at least one reference mediaId.", false);
      }
      assertSingleBatchVideoSettingsSupported(payload, "Omni Reference Video");
      const tab = await deps3.findFlowTab(payload.projectId);
      if (!tab?.id) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
      const liveProjectId = projectIdFromUrl(tab.url ?? "");
      if (liveProjectId !== payload.projectId) {
        throw bridgeError(
          "PROJECT_MISMATCH",
          `Active Google Flow tab project (${liveProjectId || "none"}) does not match request projectId (${payload.projectId}).`,
          false
        );
      }
      throwIfGenerationAborted(requestId);
      deps3.pacer?.admissionCheck()();
      const captchaToken = await batchCaptchaToken(payload.projectId, FLOW_BATCH_CAPTCHA_ACTION.VIDEO);
      throwIfGenerationAborted(requestId);
      const fReq = buildFlowReferenceVideoRequest({
        prompt,
        projectId: payload.projectId,
        referenceMediaIds,
        model: payload.modelKey,
        aspect: payload.aspectRatio ?? "16:9"
      }).split(FLOW_BATCH_CAPTCHA_SLOT).join(captchaToken);
      try {
        deps3.pacer?.admissionCheck()();
        if (deps3.pacer) await deps3.pacer.recordSubmit();
        const result = await timeoutable(
          runFlowBatchPageRpc({
            tabId: tab.id,
            rpcId: FLOW_BATCH_RPC.GENERATE_VIDEO_REFERENCES,
            fReq
          }),
          12e4
        );
        return await completeOperationBackedBatchVideo(
          tab.id,
          payload,
          FLOW_BATCH_RPC.GENERATE_VIDEO_REFERENCES,
          result.text,
          requestId
        );
      } catch (error) {
        if (deps3.pacer) await deps3.pacer.observeError(toFlowBatchBridgeError(error));
        throw error;
      }
    }
    async function pollFlowBatchMediaStatus(payload, expectedType) {
      if (stoppedBatchMediaIds.has(payload.mediaId)) {
        return { status: "CANCELED" };
      }
      const tab = await deps3.findFlowTab(payload.projectId);
      if (!tab?.id) return void 0;
      const liveProjectId = projectIdFromUrl(tab.url ?? "");
      if (liveProjectId !== payload.projectId) return void 0;
      try {
        const result = await flowBatchPollerForTab(tab.id).pollMedia(
          payload.mediaId,
          payload.projectId,
          expectedType ?? payload.mediaType
        );
        if (result.status === "SUCCESSFUL" && result.url) {
          return {
            status: "SUCCESSFUL",
            media: {
              mediaId: payload.mediaId,
              type: result.mediaType ?? (result.url.includes("/video/") ? "VIDEO" : "IMAGE"),
              projectId: payload.projectId,
              previewUrl: result.url
            }
          };
        }
        return {
          status: "ACTIVE"
        };
      } catch (error) {
        const normalized = toFlowBatchBridgeError(error);
        const code = String(normalized.code ?? "BATCH_RPC_UNAVAILABLE");
        return mayFallbackFromBatch(code) ? void 0 : {
          status: "FAILED",
          errorMessage: normalized.message
        };
      }
    }
    return {
      generateT2iViaBatch,
      generateT2iBatchVariants,
      generateT2vViaBatch,
      generateI2vViaBatch,
      generateInterpolationViaBatch,
      generateReferenceVideoViaBatch,
      pollFlowBatchMediaStatus,
      stopBatchPolling
    };
  }

  // src/background/swGenerateResponseCapture.ts
  var UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  var MEDIA_KEY_RE = /^(mediaGenerationId|generatedMediaId|mediaId|mediaKey|videoId|imageId|name)$/i;
  var SKIP_PATH_RE = /^(operation|operations\.operation|request|requests|clientContext|project|projectId|scene|sceneId|workflow|session|startImage|endImage|referenceImages|videoInput|inputs?)$/i;
  function isFlowGenerateRequest(url, method) {
    if ((method ?? "").toUpperCase() !== "POST") return false;
    if (/recaptcha|\/log\b|\/log\?|metrics|telemetry|analytics/i.test(url)) return false;
    return /batchAsyncGenerate|:generate|generateVideo|generateImage|runVideoFx|runImageFx|flowMedia:batch/i.test(url);
  }
  function extractGeneratedMediaIds(body, exclude) {
    let json;
    try {
      json = JSON.parse(String(body ?? "").replace(/^\)\]\}'\s*/, ""));
    } catch {
      return [];
    }
    const skip = new Set(exclude.map((id) => id.toLowerCase()));
    const found = [];
    const walk = (node, skipped) => {
      if (Array.isArray(node)) {
        for (const item of node) walk(item, skipped);
        return;
      }
      if (!node || typeof node !== "object") return;
      for (const [key, value] of Object.entries(node)) {
        const underSkip = skipped || SKIP_PATH_RE.test(key);
        if (typeof value === "string") {
          if (underSkip || !MEDIA_KEY_RE.test(key)) continue;
          const id = value.match(UUID_RE)?.[0]?.toLowerCase();
          if (id && !skip.has(id) && !found.includes(id)) found.push(id);
        } else {
          walk(value, underSkip);
        }
      }
    };
    walk(json, false);
    return found;
  }
  function isPromptCarryingBatchexecute(url, method, postData, prompt) {
    if ((method ?? "").toUpperCase() !== "POST" || !postData || !/\/batchexecute\b/.test(url)) return false;
    const needle = prompt.replace(/\s+/g, " ").trim().slice(0, 48);
    if (needle.length < 8) return false;
    let decoded = postData;
    try {
      decoded = decodeURIComponent(postData.replace(/\+/g, " "));
    } catch {
    }
    return decoded.replace(/\\+"/g, '"').replace(/\s+/g, " ").includes(needle);
  }
  function extractBatchexecuteUuids(body, exclude) {
    const skip = new Set(exclude.map((id) => id.toLowerCase()));
    const found = [];
    for (const match of String(body ?? "").matchAll(new RegExp(UUID_RE.source, "gi"))) {
      const id = match[0].toLowerCase();
      if (!skip.has(id) && !found.includes(id)) found.push(id);
    }
    return found;
  }
  var ASB_TOKEN_RE = /\\?\/asb\\?\/([A-Za-z0-9_-]{20,})(?:[=?&#\\/"'\s]|$)/g;
  var VIDEO_URL_UUID_RE = /flow-content\.google\\?\/video\\?\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/gi;
  function extractVideoUrlMediaIds(body, exclude) {
    const skip = new Set(exclude.map((id) => id.toLowerCase()));
    const found = [];
    for (const m of String(body || "").matchAll(VIDEO_URL_UUID_RE)) {
      const id = m[1].toLowerCase();
      if (!skip.has(id) && !found.includes(id)) found.push(id);
    }
    return found;
  }
  function extractAsbMediaPairs(body, exclude) {
    const text = String(body || "");
    if (!text.includes("/asb/")) return [];
    const skip = new Set(exclude.map((id) => id.toLowerCase()));
    const pairs = [];
    const uuidGlobal = new RegExp(UUID_RE.source, "gi");
    for (const m of text.matchAll(ASB_TOKEN_RE)) {
      const fp = m[1];
      const pos = m.index ?? 0;
      const win = text.slice(Math.max(0, pos - 420), Math.min(text.length, pos + 420));
      const uuids = [...new Set([...win.matchAll(uuidGlobal)].map((x) => x[0].toLowerCase()).filter((id) => !skip.has(id)))];
      if (uuids.length === 1) pairs.push({ fp, mediaId: uuids[0] });
    }
    return pairs;
  }

  // src/background/t2iCollectionAttribution.ts
  var lower = (value) => value.toLowerCase();
  function selectAttributedImageCollection(input) {
    const baseline = new Set(input.baselineIds.map(lower));
    const claimed = new Set(input.claimedIds.map(lower));
    const seen = /* @__PURE__ */ new Set();
    const matched = [];
    for (const candidate of input.candidates) {
      const id = candidate.mediaId ? lower(candidate.mediaId) : "";
      if (!id || seen.has(id) || baseline.has(id) || claimed.has(id) || !candidate.matchedPrompt) continue;
      seen.add(id);
      matched.push(candidate);
    }
    if (input.responses.length > input.count) {
      return { state: "AMBIGUOUS", reason: "TOO_MANY_REQUESTS", matched: matched.length };
    }
    if (matched.length > input.count) {
      return { state: "AMBIGUOUS", reason: "TOO_MANY_MATCHES", matched: matched.length };
    }
    const located = [];
    let withoutResponse = 0;
    for (const candidate of matched) {
      const id = lower(candidate.mediaId);
      const hits = [];
      input.responses.forEach((ids, request) => {
        const position = ids ? ids.findIndex((value) => lower(value) === id) : -1;
        if (position >= 0) hits.push({ request, position });
      });
      if (hits.length > 1) {
        return { state: "AMBIGUOUS", reason: "ID_IN_MULTIPLE_RESPONSES", matched: matched.length };
      }
      if (hits.length === 1) located.push({ candidate, ...hits[0] });
      else withoutResponse += 1;
    }
    const verified2 = located.length;
    const pending = input.pendingRequests ?? 0;
    if (verified2 === input.count && withoutResponse === 0 && pending === 0) {
      located.sort((a, b) => a.request - b.request || a.position - b.position);
      return { state: "COMPLETE", mediaIds: located.map((entry) => entry.candidate.mediaId) };
    }
    if (!input.timedOut) return { state: "PENDING", matched: verified2 };
    if (pending > 0) return { state: "AMBIGUOUS", reason: "UNVERIFIED_REQUEST", matched: verified2 };
    if (withoutResponse > 0) return { state: "AMBIGUOUS", reason: "MATCH_WITHOUT_RESPONSE", matched: verified2 };
    return { state: "PARTIAL", matched: verified2 };
  }
  var UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
  var IMAGE_URL_ID_RE = new RegExp(`flow-content\\.google(?:\\\\*/)+image(?:\\\\*/)+(${UUID})`, "gi");
  var BARE_UUID_RE = new RegExp(UUID, "gi");
  function extractFlowImageResponseIds(body, exclude) {
    const skip = new Set(exclude.map(lower));
    const collect = (re, group) => {
      const found = [];
      for (const match of String(body ?? "").matchAll(re)) {
        const id = lower(match[group]);
        if (!skip.has(id) && !found.includes(id)) found.push(id);
      }
      return found;
    };
    const fromUrls = collect(IMAGE_URL_ID_RE, 1);
    return fromUrls.length ? fromUrls : collect(BARE_UUID_RE, 0);
  }
  var MODEL_ID_RE = /^[A-Z][A-Z0-9_]{1,95}$/;
  var typeOf = (value) => value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  var intOrNull = (value) => Number.isInteger(value) ? value : null;
  function describeFlowImageRequestShape(postData) {
    try {
      const freq = new URLSearchParams(postData).get("f.req");
      if (!freq) return null;
      const rpc = JSON.parse(freq)?.[0]?.[0];
      if (!Array.isArray(rpc) || rpc[0] !== FLOW_BATCH_RPC.GENERATE_IMAGE || typeof rpc[1] !== "string") return null;
      const inner = JSON.parse(rpc[1]);
      if (!Array.isArray(inner)) return null;
      const rawItems = Array.isArray(inner[1]) ? inner[1] : [];
      const items = rawItems.slice(0, 8).map((raw) => {
        const item = Array.isArray(raw) ? raw : [];
        const context2 = Array.isArray(item[7]) ? item[7] : [];
        const model2 = typeof item[5] === "string" && MODEL_ID_RE.test(item[5]) ? item[5] : null;
        return {
          slotTypes: item.slice(0, 20).map(typeOf),
          aspect: intOrNull(item[4]),
          model: model2,
          surface: intOrNull(context2[1]),
          hasReferences: Array.isArray(item[2]) && item[2].length > 0,
          captchaSlotTypes: Array.isArray(context2[10]) ? context2[10].slice(0, 4).map(typeOf) : []
        };
      });
      return { itemCount: rawItems.length, innerSlotTypes: inner.slice(0, 12).map(typeOf), items };
    } catch {
      return null;
    }
  }
  function collectionPromptUsable(prompt) {
    return prompt.replace(/\s+/g, " ").trim().slice(0, 48).length >= 8;
  }
  function isImageBatchPost(url, method) {
    if ((method ?? "").toUpperCase() !== "POST" || !/\/batchexecute\b/.test(url)) return false;
    try {
      return (new URL(url, "https://flow.google.com").searchParams.get("rpcids") ?? "").split(",").includes(FLOW_BATCH_RPC.GENERATE_IMAGE);
    } catch {
      return false;
    }
  }
  function primaryRpcErrorCode(body) {
    const envelope = parseFlowBatchEnvelope(body).find((entry) => entry.rpcId === FLOW_BATCH_RPC.GENERATE_IMAGE);
    if (!envelope || envelope.error === void 0) return void 0;
    const detail = envelope.error;
    if (Number.isInteger(detail)) return detail;
    return Array.isArray(detail) && Number.isInteger(detail[0]) ? detail[0] : null;
  }
  var FlowUiCollectionNetworkTracker = class {
    constructor(prompt, exclude) {
      this.prompt = prompt;
      this.exclude = exclude;
    }
    requests = [];
    onRequestWillBeSent(requestId, url, method, postData) {
      if (!requestId || !isImageBatchPost(url, method) || this.find(requestId)) return "IGNORED";
      if (!postData) {
        this.requests.push({ requestId, ours: false });
        return "NEEDS_POST_DATA";
      }
      if (!isPromptCarryingBatchexecute(url, method, postData, this.prompt)) return "IGNORED";
      this.requests.push({ requestId, ours: true, shape: describeFlowImageRequestShape(postData) });
      return "TRACKED";
    }
    /** Resolve a request whose body was not inlined; a non-matching or empty body is dropped. */
    onPostData(requestId, postData) {
      const entry = this.find(requestId);
      if (!entry || entry.ours) return;
      if (postData && isPromptCarryingBatchexecute("/batchexecute", "POST", postData, this.prompt)) {
        entry.ours = true;
        entry.shape = describeFlowImageRequestShape(postData);
      } else {
        this.requests.splice(this.requests.indexOf(entry), 1);
      }
    }
    onResponseBody(requestId, body) {
      const entry = this.find(requestId);
      if (!entry || entry.ids) return;
      entry.rpcErrorCode = primaryRpcErrorCode(body);
      entry.ids = entry.rpcErrorCode === void 0 ? extractFlowImageResponseIds(body, this.exclude) : [];
    }
    isTracked(requestId) {
      return Boolean(this.find(requestId));
    }
    snapshot() {
      const ours = this.requests.filter((entry) => entry.ours);
      return {
        rpcCount: ours.length,
        unverified: this.requests.length - ours.length,
        responses: ours.map((entry) => entry.ids ? [...entry.ids] : void 0),
        rpcErrorCodes: ours.filter((entry) => entry.rpcErrorCode !== void 0).map((entry) => entry.rpcErrorCode ?? -1),
        requestShapes: ours.map((entry) => entry.shape).filter((shape) => Boolean(shape))
      };
    }
    find(requestId) {
      return this.requests.find((entry) => entry.requestId === requestId);
    }
  };

  // src/background/t2iCollectionAdmission.ts
  function assertT2iCollectionRequest(payload) {
    const count = payload.batchCount;
    if (payload.kind !== "t2i" || !payload.projectId || typeof count !== "number" || !Number.isInteger(count) || count < 2 || count > 4) {
      throw new Error("T2I x2\u2013x4 collection requires kind=t2i, a projectId, and an integer batchCount from 2 to 4.");
    }
    if (payload.transportPreference === "BATCH_RPC") {
      throw new Error("T2I x2\u2013x4 collection runs only through the Flow UI composer; the batch RPC route is refused.");
    }
    const label = String(payload.modelLabel ?? "").trim();
    if (!label) {
      throw new Error("T2I x2\u2013x4 collection requires a model label so the Flow UI can bind and verify the model.");
    }
    const videoFamily = (family) => family === "omni" || family === "veo";
    if (videoFamily(modelFamilyOfKey(payload.modelKey)) || videoFamily(modelFamilyOfLabel(label)) || modelKeyContradictsLabel(payload.modelKey, label)) {
      throw new Error("T2I x2\u2013x4 collection requires a consistent image model key and label.");
    }
  }

  // src/background/t2iBatchDispatch.ts
  function invalidInput(message) {
    return Object.assign(new Error(message), { code: "INVALID_INPUT", retryable: false });
  }
  function invalidBatchResult() {
    return Object.assign(new Error("T2I batch returned incomplete or mismatched project images."), { code: "BATCH_PROTOCOL_ERROR", retryable: false });
  }
  function createT2iBatchDispatch(mutex, deps3) {
    return async (payload, requestId) => {
      try {
        assertT2iCollectionRequest(payload);
      } catch (error) {
        throw invalidInput(error instanceof Error ? error.message : "Invalid T2I batch request.");
      }
      const check = () => throwIfGenerationAborted(requestId);
      const release = await mutex.acquire(check);
      trackGenerationStart(requestId, payload.projectId);
      try {
        check();
        if (!deps3.providerProjectVerified) {
          throw Object.assign(new Error("T2I batch provider provenance is not verified by the current captured response shape."), {
            code: "BATCH_PROVENANCE_UNVERIFIED",
            retryable: false
          });
        }
        let images;
        try {
          images = await deps3.submit(payload, requestId);
        } catch (error) {
          const mapped = toFlowBatchBridgeError(error);
          Object.assign(mapped, { retryable: false });
          throw mapped;
        }
        if (!Array.isArray(images) || images.length !== payload.batchCount || new Set(images.map((image) => image?.mediaId)).size !== payload.batchCount || images.some((image) => !image || typeof image.mediaId !== "string" || !image.mediaId.trim() || image.type !== "IMAGE" || image.projectId !== payload.projectId)) {
          throw invalidBatchResult();
        }
        let verified2 = false;
        try {
          verified2 = await deps3.providerProjectVerified(payload.projectId, images.map((image) => image.mediaId));
        } catch {
        }
        const finalized = await finalizeBatchGenerateAgainstAbort(
          requestId,
          images,
          (mediaId) => deps3.cancel(payload.projectId, mediaId)
        );
        if (!verified2) {
          throw Object.assign(new Error("T2I batch media membership could not be verified against the provider project."), {
            code: "BATCH_PROVENANCE_UNVERIFIED",
            retryable: false
          });
        }
        check();
        return { images: finalized };
      } finally {
        endGeneration(requestId);
        release();
      }
    };
  }

  // src/background/t2iProviderMembership.ts
  function hasMediaUrl(value, mediaId, kind) {
    if (typeof value === "string") {
      try {
        const url = new URL(value);
        return url.protocol === "https:" && url.hostname === "flow-content.google" && (mediaId ? url.pathname === `/${kind}/${mediaId}` : url.pathname.startsWith(`/${kind}/`));
      } catch {
        return false;
      }
    }
    return Array.isArray(value) && value.some((child) => hasMediaUrl(child, mediaId, kind));
  }
  async function verifyT2iProviderMembership(projectId, mediaIds, readMedia) {
    if (!projectId || !mediaIds.length || mediaIds.some((id) => !id?.trim()) || new Set(mediaIds).size !== mediaIds.length) return false;
    try {
      for (const id of mediaIds) {
        const raw = await readMedia(FLOW_BATCH_RPC.MEDIA, buildFlowMediaRequest(id), id);
        const record = firstFlowBatchPayload(raw, FLOW_BATCH_RPC.MEDIA);
        if (!Array.isArray(record) || record[0] !== id || record[1] !== projectId || !hasMediaUrl(record, id, "image") || hasMediaUrl(record, void 0, "video")) return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  // src/ui/studio/providerProjectMedia.ts
  var ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var VIDEO_MODEL_RE = /(?:^|\/)(?:veo|omni|abra|macaron)_|(?:_t2v_|_r2v_|_i2v_|_extend_|_extension_|_upsampler_|video)/i;
  function isProviderVideoRecord(record) {
    const details = Array.isArray(record[5]) ? record[5] : [];
    const spec = Array.isArray(details[6]) ? details[6] : [];
    const variants = Array.isArray(spec[1]) ? spec[1] : [];
    const firstVariant = Array.isArray(variants[0]) ? variants[0] : [];
    const primaryModel = firstVariant[0];
    if (typeof primaryModel === "string" && VIDEO_MODEL_RE.test(primaryModel)) return true;
    const metadata = Array.isArray(record[7]) ? record[7] : [];
    const metaPrimary = Array.isArray(metadata[0]) ? metadata[0] : [];
    const secondaryModel = metaPrimary[12];
    return typeof secondaryModel === "string" && VIDEO_MODEL_RE.test(secondaryModel);
  }
  function imageThumbnail(record) {
    const asbUrls = [];
    const googleCdnUrls = [];
    const flowContentUrls = [];
    const visit = (node, depth) => {
      if (depth > 20 || asbUrls.length >= 8) return;
      if (typeof node === "string") {
        if (/^https:\/\/[^/]+\/(?:u\/\d+\/)?asb\/\S+/i.test(node)) {
          asbUrls.push(node);
        } else if (/^\/(?:u\/\d+\/)?asb\/\S+/i.test(node)) {
          asbUrls.push(`https://flow.google.com${node}`);
        } else if (flowContentUrls.length < 8 && /^https:\/\/flow-content\.google\/image\/\S+/i.test(node)) {
          flowContentUrls.push(node);
        } else if (googleCdnUrls.length < 8 && /^https:\/\/(?:[a-z0-9-]+\.googleusercontent\.com|storage\.googleapis\.com)\/\S+/i.test(node) && !/\/video\//i.test(node)) {
          googleCdnUrls.push(node);
        }
        return;
      }
      if (Array.isArray(node)) for (const child of node) visit(child, depth + 1);
    };
    visit(record, 0);
    return asbUrls[0] ?? flowContentUrls.find((u) => u.includes("?")) ?? googleCdnUrls[0] ?? flowContentUrls[0];
  }
  function extractRawImagePrompt(record) {
    const row5 = Array.isArray(record[5]) ? record[5] : [];
    const row6 = Array.isArray(record[6]) ? record[6] : [];
    const nested = Array.isArray(row5[6]) ? row5[6] : [];
    const generated = Array.isArray(nested[2]) ? nested[2] : [];
    const first = Array.isArray(generated[0]) ? generated[0] : [];
    const secondary = Array.isArray(row6[0]) ? row6[0] : [];
    const options = [first[0], row5[1], secondary[7]];
    const prompt = options.find((value) => typeof value === "string" && value.length >= 10 && !/^https?:/i.test(value) && !ID_RE.test(value) && !/^[A-Z0-9_]+$/.test(value));
    return typeof prompt === "string" ? prompt.replace(/\s+/g, " ").trim().slice(0, 4e3) : void 0;
  }
  function imageTitle(record, mediaId) {
    const prompt = extractRawImagePrompt(record);
    return prompt ? prompt.slice(0, 180) : "Flow image \xB7 " + mediaId.slice(0, 8);
  }
  function extractProviderProjectMediaIndex(payload, projectId) {
    if (!ID_RE.test(projectId) || !Array.isArray(payload) || !Array.isArray(payload[1]) || !Array.isArray(payload[2])) {
      return [];
    }
    const operationPrompts = /* @__PURE__ */ new Map();
    for (const record of payload[1]) {
      if (!Array.isArray(record) || record[4] !== projectId || !Array.isArray(record[3])) continue;
      const assetId = record[3][4];
      const title = record[3][0];
      if (typeof assetId === "string" && typeof title === "string") {
        operationPrompts.set(assetId.toLowerCase(), title.replace(/\s+/g, " ").trim().slice(0, 4e3));
      }
    }
    const seen = /* @__PURE__ */ new Set();
    const entries = [];
    for (const record of payload[2]) {
      if (!Array.isArray(record) || record[1] !== projectId) continue;
      const mediaId = record[0];
      if (typeof mediaId !== "string" || !ID_RE.test(mediaId)) continue;
      const normalizedId = mediaId.toLowerCase();
      if (seen.has(normalizedId)) continue;
      seen.add(normalizedId);
      const isVideo = isProviderVideoRecord(record);
      const opPrompt = operationPrompts.get(normalizedId) ?? "";
      const rawPrompt = extractRawImagePrompt(record) ?? "";
      const prompt = rawPrompt.length > opPrompt.length ? rawPrompt : opPrompt;
      const thumb = imageThumbnail(record);
      const secondaryId = typeof record[2] === "string" && ID_RE.test(record[2]) ? record[2].toLowerCase() : void 0;
      entries.push({
        mediaId: normalizedId,
        mediaType: isVideo ? "VIDEO" : "IMAGE",
        prompt,
        previewUrl: isVideo ? void 0 : thumb,
        thumbnailUrl: thumb,
        ...secondaryId && secondaryId !== normalizedId ? { assetId: secondaryId } : {}
      });
    }
    return entries;
  }
  function parseProviderProjectMediaListing(payload, projectId) {
    if (!ID_RE.test(projectId) || !Array.isArray(payload) || !Array.isArray(payload[1]) || !Array.isArray(payload[2])) {
      throw new Error("Google Flow project media listing returned an unexpected schema.");
    }
    const seen = /* @__PURE__ */ new Set();
    const items = [];
    let imageCount = 0;
    let videoCount = 0;
    const operationTitles = /* @__PURE__ */ new Map();
    for (const record of payload[1]) {
      if (!Array.isArray(record) || record[4] !== projectId || !Array.isArray(record[3])) continue;
      const assetId = record[3][4];
      const title = record[3][0];
      if (typeof assetId === "string" && typeof title === "string") {
        operationTitles.set(assetId, title.slice(0, 180));
      }
    }
    for (const record of payload[2]) {
      if (!Array.isArray(record) || record[1] !== projectId) continue;
      const mediaId = record[0];
      if (typeof mediaId !== "string" || !(ID_RE.test(mediaId) || mediaId.endsWith("_upsampled") && ID_RE.test(mediaId.slice(0, -10))) || seen.has(mediaId)) continue;
      seen.add(mediaId);
      const isVideo = isProviderVideoRecord(record);
      const title = operationTitles.get(mediaId) || (isVideo ? mediaId.endsWith("_upsampled") ? "Video Upscaled" : "Flow video \xB7 " + mediaId.slice(0, 8) : imageTitle(record, mediaId));
      const mediaType = isVideo ? "VIDEO" : "IMAGE";
      items.push({
        id: projectId + ":" + mediaId,
        mediaId,
        projectId,
        mediaType,
        fileName: title,
        previewUrl: isVideo ? void 0 : imageThumbnail(record)
      });
      if (isVideo) videoCount++;
      else imageCount++;
    }
    return { projectId, items, imageCount, videoCount };
  }

  // src/background/swPreflightCache.ts
  var BATCH_ROUTE_COOLDOWN_MS = 10 * 60 * 1e3;
  var batchRouteDownUntil = 0;
  function batchRouteAllowed(now = Date.now()) {
    return now >= batchRouteDownUntil;
  }
  function noteBatchRouteUnavailable(now = Date.now()) {
    batchRouteDownUntil = now + BATCH_ROUTE_COOLDOWN_MS;
  }
  var MODEL_PROOF_TTL_MS = 9e4;
  var modelProof = null;
  function rememberModelProof(proof) {
    modelProof = proof;
  }
  function hasFreshModelProof(tabId, model2, url, now = Date.now()) {
    return Boolean(modelProof) && modelProof.tabId === tabId && modelProof.model === model2 && modelProof.url === url && now - modelProof.at < MODEL_PROOF_TTL_MS;
  }
  function clearModelProof() {
    modelProof = null;
  }

  // src/background/swFlowTabWatchdog.ts
  var FLOW_TAB_WATCH_INTERVAL_MS = 5e3;
  var FLOW_TAB_PING_TIMEOUT_MS = 2e4;
  var FLOW_TAB_MAX_BAD_SAMPLES = 5;
  function classifyFlowTabHealth(tab, badSamples) {
    if (!tab) return "REMOVED";
    if (tab.discarded) return "DISCARDED";
    if (tab.status === "unloaded") return badSamples >= FLOW_TAB_MAX_BAD_SAMPLES ? "CRASHED" : "SUSPECT";
    if (badSamples >= FLOW_TAB_MAX_BAD_SAMPLES) return "UNRESPONSIVE";
    return badSamples > 0 ? "SUSPECT" : "OK";
  }
  var LOST_COPY = {
    REMOVED: "Tab Google Flow \u0111\xE3 b\u1ECB \u0111\xF3ng trong l\xFAc \u0111ang t\u1EA1o media.",
    DISCARDED: "Chrome \u0111\xE3 t\u1EA1m ng\u01B0ng (discard) tab Google Flow trong l\xFAc \u0111ang t\u1EA1o media.",
    CRASHED: "Tab Google Flow b\u1ECB treo ho\u1EB7c \u0111\xE3 d\u1EEBng t\u1EA3i (trang tr\u1EAFng) trong l\xFAc \u0111ang t\u1EA1o media.",
    UNRESPONSIVE: "Tab Google Flow kh\xF4ng c\xF2n ph\u1EA3n h\u1ED3i trong l\xFAc \u0111ang t\u1EA1o media."
  };
  function flowTabLostMessage(kind) {
    return `FLOW_TAB_LOST[${kind}]: ${LOST_COPY[kind]} Media c\xF3 th\u1EC3 v\u1EABn \u0111ang \u0111\u01B0\u1EE3c t\u1EA1o trong Flow \u2014 h\xE3y t\u1EA3i l\u1EA1i tab Flow, ki\u1EC3m tra k\u1EBFt qu\u1EA3 r\u1ED3i b\u1EA5m Th\u1EED l\u1EA1i.`;
  }
  function flowTabLostError(kind) {
    const error = new Error(flowTabLostMessage(kind));
    error.code = "FLOW_TAB_LOST";
    error.retryable = true;
    return error;
  }
  function watchFlowTab(tabId, deps3) {
    let stopped = false;
    let bad = 0;
    let timer;
    let reject;
    const lost = new Promise((_resolve, rej) => {
      reject = rej;
    });
    lost.catch(() => void 0);
    const intervalMs = deps3.intervalMs ?? FLOW_TAB_WATCH_INTERVAL_MS;
    const pingTimeoutMs = deps3.pingTimeoutMs ?? FLOW_TAB_PING_TIMEOUT_MS;
    const fail = (kind) => {
      if (stopped) return;
      stop();
      reject(flowTabLostError(kind));
    };
    const onRemoved = (removedId) => {
      if (removedId === tabId) fail("REMOVED");
    };
    const timedPing = async () => {
      let t;
      try {
        return await Promise.race([
          deps3.ping(tabId).then(Boolean).catch(() => false),
          new Promise((resolve) => {
            t = setTimeout(() => resolve(false), pingTimeoutMs);
          })
        ]);
      } finally {
        if (t) clearTimeout(t);
      }
    };
    const tick = async () => {
      if (stopped) return;
      const tab = await deps3.getTab(tabId).catch(() => void 0);
      let sampleBad = !tab || tab.discarded || tab.status === "unloaded";
      if (!sampleBad && tab?.status !== "loading") sampleBad = !await timedPing();
      if (stopped) return;
      bad = sampleBad ? bad + 1 : 0;
      const health = classifyFlowTabHealth(tab, bad);
      if (health !== "OK" && health !== "SUSPECT") {
        fail(health);
        return;
      }
      if (health === "SUSPECT") {
        try {
          deps3.onSuspect?.(tabId, bad);
        } catch {
        }
      }
      timer = setTimeout(() => {
        void tick();
      }, intervalMs);
    };
    function stop() {
      if (stopped) return;
      stopped = true;
      if (timer) clearTimeout(timer);
      deps3.removeRemovedListener?.(onRemoved);
    }
    deps3.addRemovedListener?.(onRemoved);
    timer = setTimeout(() => {
      void tick();
    }, intervalMs);
    return { lost, stop };
  }

  // src/shared/extendModelPolicy.ts
  var EXTEND_DEFAULT_MODEL_LABEL = "Veo 3.1 - Lite";
  function isLiteChip(chip) {
    return composerChipMatchesRequestedModel(chip, EXTEND_DEFAULT_MODEL_LABEL) || composerChipMatchesRequestedModel(chip, `${EXTEND_DEFAULT_MODEL_LABEL} [Lower Priority]`);
  }
  function resolveExtendModelCommit(input) {
    const requested = input.requested.trim();
    const chip = (input.chip ?? "").trim();
    if (chip && composerChipMatchesRequestedModel(chip, requested)) {
      return { ok: true, model: requested, substituted: false };
    }
    const offered = input.options.some((option) => flowModelOptionMatchesRequested(option, requested));
    if (!offered && chip && isLiteChip(chip)) {
      return { ok: true, model: chip.replace(/\s+/g, " "), substituted: true };
    }
    if (offered) {
      return {
        ok: false,
        message: `EXTEND_MODEL_MISMATCH: Flow kh\xF4ng chuy\u1EC3n \u0111\u01B0\u1EE3c sang m\xF4 h\xECnh "${requested}" khi M\u1EDF r\u1ED9ng video (\u0111ang ch\u1ECDn: "${chip || "kh\xF4ng r\xF5"}"). FlowGraph ch\u01B0a g\u1EEDi y\xEAu c\u1EA7u (kh\xF4ng t\u1ED1n credit). H\xE3y b\u1EA5m Th\u1EED l\u1EA1i.`
      };
    }
    return {
      ok: false,
      message: `EXTEND_MODEL_MISMATCH: Flow ch\u1EC9 h\u1ED7 tr\u1EE3 "${EXTEND_DEFAULT_MODEL_LABEL}" khi M\u1EDF r\u1ED9ng video, kh\xF4ng c\xF3 "${requested}" (\u0111ang ch\u1ECDn: "${chip || "kh\xF4ng r\xF5"}"). H\xE3y ch\u1ECDn "${EXTEND_DEFAULT_MODEL_LABEL}" tr\xEAn node Extend r\u1ED3i b\u1EA5m Th\u1EED l\u1EA1i.`
    };
  }

  // src/background/flowExtendMode.ts
  var EXTEND_CHIP_SELECTOR = [
    'button[aria-label="Tho\xE1t kh\u1ECFi ch\u1EBF \u0111\u1ED9 m\u1EDF r\u1ED9ng"]',
    'button[aria-label="Exit extend mode"]',
    'button[class*="extend-mode"]'
  ].join(", ");
  var EXTEND_CHIP_TEXT_EXPRESSION = `(() => {
  const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const direct = [...document.querySelectorAll(${JSON.stringify(EXTEND_CHIP_SELECTOR)})].find(visible);
  if (direct) return clean(direct.innerText);
  const byText = [...document.querySelectorAll('button')].find((b) => visible(b)
    && /^(M\u1EDF r\u1ED9ng|K\xE9o d\xE0i|Extend)\\b/i.test(clean(b.innerText)) && /close$/.test(clean(b.innerText))
    && !b.closest('[role="menu"], .cdk-overlay-pane'));
  return byText ? clean(byText.innerText) : '';
})()`;
  var EXTEND_ENGAGE_EXPRESSION = `(async () => {
  const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const chipText = () => ${EXTEND_CHIP_TEXT_EXPRESSION};
  const already = chipText();
  if (already) return { ok: true, stage: 'already', chip: already };
  const isAdd = (b) => {
    if (b.closest('[role="menu"], .cdk-overlay-pane')) return false;
    const aria = (b.getAttribute('aria-label') || '').trim();
    const icon = clean(b.querySelector('mat-icon, i')?.textContent || '');
    return aria === 'Th\xEAm \u0111o\u1EA1n video' || aria === 'Add clip' || clean(b.innerText) === 'add_2' || icon === 'add_2';
  };
  let add;
  for (let i = 0; i < 40 && !add; i += 1) {
    add = [...document.querySelectorAll('button')].find(isAdd);
    if (!add) await sleep(250);
  }
  if (!add) return { ok: false, stage: 'no-add-button', chip: '' };
  const findItem = () => {
    const tagged = document.querySelector('flow-menu-item.extend-clip-option button, flow-menu-item.extend-clip-option [role="menuitem"]');
    if (tagged) return tagged;
    return [...document.querySelectorAll('[role="menu"] [role="menuitem"], [role="menu"] button, .cdk-overlay-pane [role="menuitem"], .cdk-overlay-pane button')]
      .find((b) => /^(?:keyboard_double_arrow_right\\s*|fast_forward\\s*|\xBB\\s*)?(M\u1EDF r\u1ED9ng|K\xE9o d\xE0i|Extend)\\b/i.test(clean(b.innerText))) || null;
  };
  let item = findItem();
  for (let open = 0; open < 3 && !item; open += 1) {
    add.click();
    for (let i = 0; i < 12 && !item; i += 1) { await sleep(150); item = findItem(); }
  }
  if (!item) return { ok: false, stage: 'no-extend-item', chip: '' };
  const itemText = clean(item.innerText).replace(/^keyboard_double_arrow_right\\s*/, '');
  const ir = item.getBoundingClientRect();
  const itemRect = ir.width > 0 && ir.height > 0 ? { x: ir.left + ir.width / 2, y: ir.top + ir.height / 2 } : null;
  item.click();
  for (let i = 0; i < 20; i += 1) {
    const chip = chipText();
    if (chip) return { ok: true, stage: 'engaged', chip, item: itemText };
    await sleep(150);
  }
  return { ok: false, stage: 'chip-not-visible', chip: '', item: itemText, itemRect };
})()`;
  function extendChipModelLabel(chipText) {
    const match = String(chipText ?? "").match(/\(([^)]+)\)/);
    return match ? match[1].replace(/\s+/g, " ").trim() : "";
  }
  function isExtendForwardPayload(payload) {
    return payload.kind === "extend" && (payload.mode ?? "Extend Forward") === "Extend Forward" && Boolean(payload.videoInput?.mediaId);
  }
  function extendModeAllowsWrite(field) {
    return field === "prompt";
  }
  var SCENE_BUILDER_TOAST_BUTTON_EXPRESSION = `(() => {
  const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
  const btn = [...document.querySelectorAll('button, a[role="button"]')]
    .find((b) => {
      const r = b.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      const text = clean(b.innerText || b.getAttribute('aria-label') || '');
      return /Chuy\u1EC3n sang Tr\xECnh d\u1EF1ng c\u1EA3nh|M\u1EDF trong Tr\xECnh d\u1EF1ng c\u1EA3nh|Go to Scene\\s*Builder|Open in Scene\\s*Builder|Go to scene/i.test(text);
    });
  if (!btn) return null;
  const r = btn.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, text: clean(btn.innerText || btn.getAttribute('aria-label') || '') };
})()`;
  var FLOW_EXTEND_RPC = "fZytfe";
  function extendSubmitUsedWrongRpc(rpc) {
    const id = String(rpc ?? "").trim();
    return Boolean(id) && id !== FLOW_EXTEND_RPC;
  }
  function isExtendRpcSubmitConfirmed(params) {
    return params.extendForward && params.extendRpcResponseCount > 0 && params.extendRpcHintCount > 0 && !params.flowNetworkErrorCode;
  }

  // src/background/flowStartFrameBind.ts
  var START_FRAME_TILE_READY_TIMEOUT_MS = 2e4;
  var START_FRAME_BIND_VERIFY_TIMEOUT_MS = 9e3;
  var START_FRAME_BIND_ATTEMPTS = 2;
  var FLOW_EXACT_TILE_READY_SRC = `function (mediaId) {
  if (!mediaId) return { ready: false, reason: 'no-media-id' };
  var lowId = String(mediaId).toLowerCase();
  var nodes = Array.prototype.slice.call(document.querySelectorAll('img, video, [data-media-id]'));
  var exact = nodes.filter(function (el) {
    var direct = String((el.getAttribute && el.getAttribute('data-media-id')) || '').toLowerCase();
    var src = String(el.currentSrc || el.src || (el.getAttribute && el.getAttribute('src')) || '').toLowerCase();
    return direct === lowId || src.indexOf(lowId) >= 0;
  });
  if (exact.length === 0) {
    var anyTile = document.querySelector('flow-grid-tile-container');
    var node = anyTile && anyTile.parentElement;
    while (node && node !== document.body) {
      if (node.scrollHeight > node.clientHeight + 4 && node.scrollTop > 0) node.scrollTop = 0;
      node = node.parentElement;
    }
    return { ready: false, reason: 'exact-tile-absent' };
  }
  for (var i = 0; i < exact.length; i += 1) {
    var el = exact[i];
    var media = /^(IMG|VIDEO)$/.test(el.tagName) ? el : el.querySelector('img, video');
    if (!media) continue;
    var r = media.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) continue;
    if (media.tagName === 'IMG' && !(media.complete && media.naturalWidth > 0)) continue;
    return { ready: true };
  }
  return { ready: false, reason: 'exact-tile-not-loaded' };
}`;
  var FLOW_SCROLL_TILE_CLEAR_OF_COMPOSER_SRC = `function (mediaId, expectedFp) {
  if (!mediaId && !expectedFp) return { ok: false, reason: 'no-media-id' };
  var lowId = String(mediaId || '').toLowerCase();
  var fp = String(expectedFp || '').trim();
  var asbRe = /\\/asb\\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/;
  var matches = Array.prototype.slice.call(document.querySelectorAll('img, video, a, [data-media-id]'))
    .filter(function (el) {
      if (el.closest && el.closest('flow-prompt-box, flow-base-prompt-box, .cdk-overlay-pane, .mobile-overlay, [role="dialog"]')) return false;
      var rawVals = [
        el.getAttribute && el.getAttribute('data-media-id'),
        el.getAttribute && el.getAttribute('data-asset-id'),
        el.getAttribute && el.getAttribute('src'),
        el.getAttribute && el.getAttribute('href'),
        el.currentSrc,
        el.src,
        el.href,
      ].filter(Boolean).map(function (v) { return String(v); });
      return rawVals.some(function (v) {
        var low = v.toLowerCase();
        if (lowId && (low === lowId || low.indexOf(lowId) >= 0)) return true;
        if (fp) {
          var m = v.match(asbRe);
          if (m && m[1] === fp) return true;
        }
        return false;
      });
    })
    .map(function (el) { return { el: el, rect: el.getBoundingClientRect() }; })
    .filter(function (entry) { return entry.rect.width > 0 && entry.rect.height > 0; })
    .sort(function (a, b) { return b.rect.width * b.rect.height - a.rect.width * a.rect.height; });
  var media = matches[0] && matches[0].el;
  if (!media) return { ok: false, reason: 'source-media-not-found' };
  var tile = (media.closest && (media.closest('flow-image-tile') || media.closest('flow-tile-container') || media.closest('[role="button"]')))
    || media.parentElement;
  if (!tile) return { ok: false, reason: 'source-media-card-not-found' };
  if (tile.scrollIntoView) tile.scrollIntoView({ block: 'center', inline: 'center' });
  var rect = tile.getBoundingClientRect();
  var promptBox = document.querySelector('flow-prompt-box');
  var promptTop = promptBox ? promptBox.getBoundingClientRect().top : window.innerHeight;
  var safeBottom = Math.min(window.innerHeight - 16, promptTop > 120 ? promptTop - 16 : window.innerHeight - 16);
  if (rect.bottom > safeBottom || rect.top < 64) {
    var scroller = tile.parentElement;
    while (scroller && scroller !== document.body) {
      if (scroller.scrollHeight > scroller.clientHeight + 8) {
        var delta = rect.bottom > safeBottom
          ? Math.min(rect.bottom - safeBottom + 24, rect.top - 72)
          : rect.top - 72;
        if (Math.abs(delta) > 4) {
          scroller.scrollTop += delta;
          rect = tile.getBoundingClientRect();
        }
        break;
      }
      scroller = scroller.parentElement;
    }
  }
  if (!rect.width || !rect.height) return { ok: false, reason: 'tile-not-visible' };
  return { ok: true, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}`;
  var FLOW_FIND_TILE_MORE_BUTTON_SRC = `function (mediaId, forceDomClick, expectedFp) {
  if (!mediaId && !expectedFp) return { ok: false, reason: 'no-media-id' };
  var lowId = String(mediaId || '').toLowerCase();
  var fp = String(expectedFp || '').trim();
  var asbRe = /\\/asb\\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/;
  var matches = Array.prototype.slice.call(document.querySelectorAll('img, video, a, [data-media-id]'))
    .filter(function (el) {
      if (el.closest && el.closest('flow-prompt-box, flow-base-prompt-box, .cdk-overlay-pane, .mobile-overlay, [role="dialog"]')) return false;
      var rawVals = [
        el.getAttribute && el.getAttribute('data-media-id'),
        el.getAttribute && el.getAttribute('data-asset-id'),
        el.getAttribute && el.getAttribute('src'),
        el.getAttribute && el.getAttribute('href'),
        el.currentSrc,
        el.src,
        el.href,
      ].filter(Boolean).map(function (v) { return String(v); });
      return rawVals.some(function (v) {
        var low = v.toLowerCase();
        if (lowId && (low === lowId || low.indexOf(lowId) >= 0)) return true;
        if (fp) {
          var m = v.match(asbRe);
          if (m && m[1] === fp) return true;
        }
        return false;
      });
    })
    .map(function (el) { return { el: el, rect: el.getBoundingClientRect() }; })
    .filter(function (entry) { return entry.rect.width > 0 && entry.rect.height > 0; })
    .sort(function (a, b) { return b.rect.width * b.rect.height - a.rect.width * a.rect.height; });
  var media = matches[0] && matches[0].el;
  if (!media) return { ok: false, reason: 'source-media-not-found' };
  var card = (media.closest && (media.closest('flow-image-tile') || media.closest('flow-tile-container') || media.closest('[role="button"]')))
    || media.parentElement;
  var scopeList = [
    card,
    media.closest && media.closest('flow-image-tile'),
    media.closest && media.closest('flow-tile-container'),
    card && card.parentElement,
  ].filter(Boolean);
  var scopes = [];
  for (var s = 0; s < scopeList.length; s += 1) {
    if (scopes.indexOf(scopeList[s]) === -1) scopes.push(scopeList[s]);
  }
  var button = null;
  for (var i = 0; i < scopes.length && !button; i += 1) {
    var btns = Array.prototype.slice.call(scopes[i].querySelectorAll('button'));
    for (var j = 0; j < btns.length; j += 1) {
      var candidate = btns[j];
      var icons = Array.prototype.slice.call(candidate.querySelectorAll('i.google-symbols, .google-symbols, mat-icon, i.material-icons'));
      var hasMoreIcon = icons.some(function (ic) { return (ic.textContent || '').trim() === 'more_vert'; });
      var aria = String(candidate.getAttribute('aria-label') || '');
      var txt = String(candidate.innerText || candidate.textContent || '');
      if (
        hasMoreIcon
        || txt.indexOf('more_vert') >= 0
        || txt.indexOf('Kh\xE1c') >= 0
        || /tu\u1EF3 ch\u1ECDn kh\xE1c|t\xF9y ch\u1ECDn kh\xE1c|more options|\\bmore\\b/i.test(aria)
        || candidate.classList.contains('mat-mdc-menu-trigger')
      ) {
        button = candidate;
        break;
      }
    }
  }
  if (!button) return { ok: false, reason: 'more-vert-not-found' };
  var rect = button.getBoundingClientRect();
  var cx = rect.left + rect.width / 2;
  var cy = rect.top + rect.height / 2;
  var style = getComputedStyle(button);
  var overlay = button.closest && button.closest('.hover-overlay');
  var overlayStyle = overlay ? getComputedStyle(overlay) : null;
  var inViewport = rect.width > 0 && rect.height > 0 && cx >= 0 && cy >= 0 && cx <= window.innerWidth && cy <= window.innerHeight;
  var cssVisible = style.display !== 'none'
    && style.visibility !== 'hidden'
    && parseFloat(style.opacity || '1') > 0.05
    && style.pointerEvents !== 'none'
    && (!overlayStyle || (overlayStyle.display !== 'none' && overlayStyle.visibility !== 'hidden' && parseFloat(overlayStyle.opacity || '1') > 0.05));
  var hitOk = false;
  if (!forceDomClick && inViewport && cssVisible) {
    if (typeof document.elementFromPoint === 'function') {
      var hit = document.elementFromPoint(cx, cy);
      hitOk = !hit || hit === button || button.contains(hit);
    } else {
      hitOk = true;
    }
  }
  if (!forceDomClick && inViewport && cssVisible && hitOk) {
    return { ok: true, x: cx, y: cy, pointerReady: true };
  }
  try {
    button.click();
    return { ok: true, openedDirectly: true, pointerReady: false };
  } catch (_) {
    return { ok: false, reason: 'more-vert-click-failed' };
  }
}`;
  var FLOW_FIND_ANIMATE_MENU_ITEM_SRC = `function (forceDomClick) {
  var menus = Array.prototype.slice.call(document.querySelectorAll(
    '[role="menu"][data-state="open"], [data-radix-menu-content], .mat-mdc-menu-panel, mat-menu-panel, .cdk-overlay-pane'
  ));
  for (var m = 0; m < menus.length; m += 1) {
    var menu = menus[m];
    // Never mistake an asset picker dialog or Settings popover for a tile context menu.
    if (menu.querySelector('flow-add-menu-popover-content, flow-add-menu-asset-item, flow-toggles')) continue;
    var mr = menu.getBoundingClientRect();
    var ms = getComputedStyle(menu);
    if (!mr.width || !mr.height || ms.display === 'none' || ms.visibility === 'hidden') continue;
    var items = Array.prototype.slice.call(menu.querySelectorAll(
      'flow-menu-item button.flow-internal-menu-item, [role="menuitem"], [role="option"], button'
    ));
    var item = items.find(function (candidate) {
      if (candidate.disabled || candidate.getAttribute('aria-disabled') === 'true') return false;
      var text = String(candidate.innerText || candidate.textContent || '').normalize('NFC');
      return text.indexOf('motion_blur') >= 0 || /T\u1EA1o \u1EA3nh \u0111\u1ED9ng|Animate|Khung h\xECnh b\u1EAFt \u0111\u1EA7u|Start frame/i.test(text);
    });
    if (!item) continue;
    var rect = item.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var host = (item.closest && item.closest('flow-menu-item')) || item;
    var inViewport = rect.width > 0 && rect.height > 0 && cx >= 0 && cy >= 0 && cx <= window.innerWidth && cy <= window.innerHeight;
    var hitOk = false;
    if (inViewport) {
      if (typeof document.elementFromPoint === 'function') {
        var hit = document.elementFromPoint(cx, cy);
        hitOk = !hit || hit === item || item.contains(hit) || (host && host.contains(hit));
      } else {
        hitOk = true;
      }
    }
    if (!forceDomClick && inViewport && hitOk) {
      return { ok: true, x: cx, y: cy, pointerReady: true };
    }
    item.click();
    return { ok: true, clickedDirectly: true, pointerReady: false };
  }
  return { ok: false, reason: 'tile-motion-item-not-found' };
}`;
  var FLOW_FIND_ADD_TO_PROMPT_MENU_ITEM_SRC = `function (forceDomClick) {
  var menus = Array.prototype.slice.call(document.querySelectorAll(
    '[role="menu"][data-state="open"], [data-radix-menu-content], .mat-mdc-menu-panel, mat-menu-panel, .cdk-overlay-pane'
  ));
  var cleanLabel = function (el) {
    var clone = el.cloneNode(true);
    if (clone.querySelectorAll) {
      Array.prototype.slice.call(clone.querySelectorAll('mat-icon, i.google-symbols, .google-symbols, i.material-icons')).forEach(function (ic) {
        if (ic.parentNode) ic.parentNode.removeChild(ic);
      });
    }
    return String(clone.textContent || el.innerText || '').normalize('NFC').replace(/\\s+/g, ' ').trim();
  };
  var isAddToPrompt = function (el) {
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    var label = cleanLabel(el);
    var aria = String(el.getAttribute('aria-label') || '').normalize('NFC').replace(/\\s+/g, ' ').trim();
    var combined = (label + ' ' + aria).trim();
    if (!combined) return false;
    if (/\\b(?:animate|edit|delete|remove|download|share|rename)\\b|t\u1EA1o \u1EA3nh \u0111\u1ED9ng|ch\u1EC9nh s\u1EEDa|x\xF3a|t\u1EA3i xu\u1ED1ng|chia s\u1EBB|\u0111\u1ED5i t\xEAn/i.test(combined)) return false;
    return /^(?:Th\xEAm v\xE0o c\xE2u l\u1EC7nh|Th\xEAm v\xE0o l\u1EDDi nh\u1EAFc|Add to prompt|Use as ingredient|Add as ingredient|D\xF9ng l\xE0m th\xE0nh ph\u1EA7n)$/i.test(label)
      || /^(?:Th\xEAm v\xE0o c\xE2u l\u1EC7nh|Th\xEAm v\xE0o l\u1EDDi nh\u1EAFc|Add to prompt|Use as ingredient|Add as ingredient|D\xF9ng l\xE0m th\xE0nh ph\u1EA7n)$/i.test(aria);
  };
  for (var m = menus.length - 1; m >= 0; m -= 1) {
    var menu = menus[m];
    if (String(menu.className || '').indexOf('exit-animation') >= 0) continue;
    if (menu.querySelector('flow-add-menu-popover-content, flow-add-menu-asset-item, flow-toggles')) continue;
    var mr = menu.getBoundingClientRect();
    var ms = getComputedStyle(menu);
    if (!mr.width || !mr.height || ms.display === 'none' || ms.visibility === 'hidden' || ms.pointerEvents === 'none' || parseFloat(ms.opacity || '1') <= 0.05) continue;
    var items = Array.prototype.slice.call(menu.querySelectorAll(
      'flow-menu-item button.flow-internal-menu-item, [role="menuitem"], [role="option"], button'
    ));
    var item = items.find(isAddToPrompt);
    if (!item) continue;
    var rect = item.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var host = (item.closest && item.closest('flow-menu-item')) || item;
    var inViewport = rect.width > 0 && rect.height > 0 && cx >= 0 && cy >= 0 && cx <= window.innerWidth && cy <= window.innerHeight;
    var hitOk = false;
    if (inViewport) {
      if (typeof document.elementFromPoint === 'function') {
        var hit = document.elementFromPoint(cx, cy);
        hitOk = !hit || hit === item || item.contains(hit) || (host && host.contains(hit));
      } else {
        hitOk = true;
      }
    }
    if (!forceDomClick && inViewport && hitOk) {
      return { ok: true, x: cx, y: cy, pointerReady: true };
    }
    item.click();
    return { ok: true, clickedDirectly: true, pointerReady: false };
  }
  return { ok: false, reason: 'tile-add-to-prompt-item-not-found' };
}`;
  var FLOW_SCROLL_GALLERY_STEP_SRC = `function (direction) {
  var inOverlay = function (el) {
    return Boolean(el && el.closest && el.closest('flow-prompt-box, flow-base-prompt-box, .cdk-overlay-pane, .mobile-overlay, [role="dialog"]'));
  };
  var scroller = null;
  var virtualViewports = Array.prototype.slice.call(document.querySelectorAll('cdk-virtual-scroll-viewport, .cdk-virtual-scroll-viewport'))
    .filter(function (el) {
      if (inOverlay(el)) return false;
      var r = el.getBoundingClientRect();
      return r.width > 200 && r.height > 150 && el.scrollHeight > el.clientHeight + 8;
    });
  if (virtualViewports.length > 0) {
    virtualViewports.sort(function (a, b) {
      var ra = a.getBoundingClientRect();
      var rb = b.getBoundingClientRect();
      return rb.width * rb.height - ra.width * ra.height;
    });
    scroller = virtualViewports[0];
  }
  if (!scroller) {
    var tile = document.querySelector('flow-grid-tile-container, flow-image-tile, flow-tile-container');
    var cur = tile && tile.parentElement;
    while (cur && cur !== document.body) {
      if (!inOverlay(cur) && cur.scrollHeight > cur.clientHeight + 8) {
        var st = getComputedStyle(cur);
        if (/(?:auto|scroll|overlay)/.test(String(st.overflowY || st.overflow || ''))) {
          scroller = cur;
          break;
        }
      }
      cur = cur.parentElement;
    }
  }
  if (!scroller && document.scrollingElement && document.scrollingElement.scrollHeight > document.scrollingElement.clientHeight + 8) {
    scroller = document.scrollingElement;
  }
  if (!scroller) return { ok: false, moved: false, atBottom: true, scrollTop: 0 };
  var before = scroller.scrollTop || 0;
  if (direction === 'top') {
    scroller.scrollTop = 0;
  } else {
    var step = Math.max(360, Math.floor((scroller.clientHeight || 600) * 0.78));
    scroller.scrollTop = before + step;
  }
  scroller.dispatchEvent(new Event('scroll'));
  var after = scroller.scrollTop || 0;
  var atBottom = after + (scroller.clientHeight || 0) >= (scroller.scrollHeight || 0) - 8;
  return { ok: true, moved: Math.abs(after - before) > 2, atBottom: atBottom, scrollTop: after };
}`;
  var FLOW_ASSET_PICKER_ROOT_SELECTOR = '.cdk-overlay-pane flow-add-menu-popover-content, .mobile-overlay[aria-label="Add assets to the project"], .mobile-overlay[aria-label*="Add assets" i], .mobile-overlay[aria-label*="Th\xEAm th\xE0nh ph\u1EA7n" i]';
  var FLOW_ASSET_PICKER_SEARCH_SELECTOR = 'input.search-input,input[aria-label*="Search" i],input[placeholder*="Search" i],input[placeholder*="assets" i],input[placeholder*="T\xECm ki\u1EBFm" i],input[type="search"],input[role="searchbox"],.search-input input';
  var FLOW_FRAME_PICKER_RESOLVER_JS = `
  const visible = (e) => {
    if (!e || !e.isConnected) return false;
    const r = e.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0 || getComputedStyle(e).visibility === 'hidden') return false;
    let cur = e;
    for (let d = 0; d < 8 && cur && cur !== document.body; d += 1) {
      const cls = String(cur.className || '');
      if (cls.includes('exit-animation') || cls.includes('ng-animating-leave')) return false;
      const st = getComputedStyle(cur);
      if (st.pointerEvents === 'none' || parseFloat(st.opacity || '1') <= 0.05) return false;
      cur = cur.parentElement;
    }
    return true;
  };
  const findPickerRoot = () => {
    const primary = [...document.querySelectorAll(${JSON.stringify(FLOW_ASSET_PICKER_ROOT_SELECTOR)})].filter(visible);
    if (primary.length) return primary.find((p) => !primary.some((other) => other !== p && p.contains(other))) || primary[0];
    const panes = [...document.querySelectorAll('.mobile-overlay,.cdk-overlay-pane,[role="dialog"],[role="menu"],[popover],mat-dialog-container')].filter((p) => visible(p) && p.getBoundingClientRect().width >= 240);
    const matchingPanes = panes.filter((p) =>
      p.querySelector('flow-add-menu-asset-item')
      || [...p.querySelectorAll(${JSON.stringify(FLOW_ASSET_PICKER_SEARCH_SELECTOR)})].some(visible)
      || [...p.querySelectorAll('button')].some((b) => visible(b) && (b.classList.contains('detail-add-to-prompt-btn') || /^(Th\xEAm v\xE0o c\xE2u l\u1EC7nh|Add to prompt|Ch\u1ECDn|Select|X\xE1c nh\u1EADn|Confirm)$/i.test((b.innerText || '').trim())))
    );
    if (matchingPanes.length) {
      return matchingPanes.find((p) => !matchingPanes.some((other) => other !== p && p.contains(other))) || matchingPanes[0];
    }
    const confirmBtn = [...document.querySelectorAll('button')].find((b) => visible(b) && (b.classList.contains('detail-add-to-prompt-btn') || /^(Th\xEAm v\xE0o c\xE2u l\u1EC7nh|Add to prompt|Ch\u1ECDn|Select|X\xE1c nh\u1EADn|Confirm)$/i.test((b.innerText || '').trim())));
    const pickerInput = [...document.querySelectorAll('input')].find((i) => visible(i) && /t\xECm ki\u1EBFm th\xE0nh ph\u1EA7n|t\xECm ki\u1EBFm|search ingredients|search assets/i.test((i.placeholder || '') + ' ' + (i.getAttribute('aria-label') || '')));
    const anchor = confirmBtn || pickerInput;
    if (!anchor) return null;
    let cur = anchor.parentElement;
    let best = null;
    for (let d = 0; d < 12 && cur && cur !== document.body; d += 1) {
      const r = cur.getBoundingClientRect();
      if (r.width >= window.innerWidth * 0.96 && r.height >= window.innerHeight * 0.96) break;
      if (r.width >= 240 && r.height >= 180 && (cur.querySelectorAll('img').length > 0 || cur.querySelector('input'))) {
        best = cur;
        if ((!confirmBtn || cur.contains(confirmBtn)) && (!pickerInput || cur.contains(pickerInput)) && cur.querySelectorAll('img').length >= 1) return cur;
      }
      cur = cur.parentElement;
    }
    return best;
  };
  const findPickerRows = (root) => {
    const native = [...root.querySelectorAll('flow-add-menu-asset-item')];
    if (native.length) return native;
    return [...root.querySelectorAll('[role="option"],[role="listitem"],li,button,div[tabindex]')].filter((el) => {
      const imgs = [...el.querySelectorAll('img')];
      if (imgs.length !== 1) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.height <= 140 && !el.querySelector('video');
    });
  };
`;
  var FLOW_FRAME_PICKER_SELECT_EXACT_SRC = `function (id, fp, projectId) {
  if (!location.pathname.includes('/project/' + projectId) || location.pathname.includes('/edit/')) {
    return { state: 'missing', search: false };
  }
  ${FLOW_FRAME_PICKER_RESOLVER_JS}
  const root = findPickerRoot();
  if (!root) return { state: 'missing', search: false };
  const search = [...root.querySelectorAll(${JSON.stringify(FLOW_ASSET_PICKER_SEARCH_SELECTOR)})].filter(visible).length === 1;
  const fingerprint = (u) => u?.match(/\\/asb\\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/)?.[1];
  const uuid = (u) => (
    u?.match(/\\/(?:image|media)\\/([0-9a-f-]{36})(?:[/?#]|$)/i)?.[1]
    || u?.match(/getMediaUrlRedirect\\?name=([0-9a-f-]{36})/i)?.[1]
  )?.toLowerCase();
  const targetId = String(id || '').toLowerCase();
  const exact = findPickerRows(root).filter((row) => {
    const imgs = [...row.querySelectorAll('img')];
    const idEls = [row, row.closest?.('button'), ...row.querySelectorAll('[data-media-id],[data-asset-id],[data-id]'), ...imgs].filter(Boolean);
    const ids = idEls
      .flatMap((e) => ['data-media-id', 'data-asset-id', 'data-id'].map((k) => e.getAttribute?.(k)?.toLowerCase()))
      .filter(Boolean);
    const bgUrls = [row, ...row.querySelectorAll('.asset-thumbnail,[style*="background"]')]
      .map((e) => getComputedStyle(e).backgroundImage || '')
      .filter((v) => v && v !== 'none');
    const urls = [...imgs.flatMap((i) => [i.currentSrc, i.src, i.getAttribute('src'), i.getAttribute('data-src')]), ...bgUrls].filter(Boolean);
    return ids.includes(targetId) || urls.some((u) => uuid(u) === targetId || (fp && fingerprint(u) === fp));
  });
  if (exact.length > 1) return { state: 'ambiguous', search };
  if (exact.length !== 1) return { state: 'missing', search };
  const row = exact[0];
  const thumb = row.querySelector('.asset-thumbnail,img');
  if (!row.isConnected || !thumb || !visible(thumb)) return { state: 'missing', search };
  const clickTarget = row.closest?.('button') || row;
  // Record the detail preview shown BEFORE we change the selection. If the exact row
  // was not already active, that preview belongs to another asset (usually row 0) and
  // must never be accepted later as the exact asset's fresh /asb/ token.
  const wasActive = clickTarget.classList?.contains('asset-item-active') || clickTarget.getAttribute?.('aria-selected') === 'true';
  const priorDetailFps = [...root.querySelectorAll('img')]
    .filter((img) => !img.closest('flow-add-menu-asset-item'))
    .flatMap((img) => [img.currentSrc, img.src, img.getAttribute('src')])
    .map((u) => fingerprint(u))
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);
  clickTarget.click();
  return { state: 'selected', search, wasActive: Boolean(wasActive), priorDetailFps };
}`;
  var FLOW_FRAME_PICKER_CONFIRM_EXACT_SRC = `function (id, fp, projectId, forceDomClick, staleFps) {
  if (!location.pathname.includes('/project/' + projectId) || location.pathname.includes('/edit/')) {
    return { state: 'closed' };
  }
  ${FLOW_FRAME_PICKER_RESOLVER_JS}
  const root = findPickerRoot();
  if (!root) return { state: 'closed' };
  const cleanBtnText = (b) => {
    const clone = b.cloneNode(true);
    clone.querySelectorAll?.('mat-icon,i.google-symbols,.google-symbols,i.material-icons').forEach((el) => el.remove());
    return (clone.textContent || b.innerText || '').normalize('NFC').replace(/\\s+/g, ' ').trim();
  };
  const buttons = [...root.querySelectorAll('button')].filter((b) =>
    visible(b) && !b.disabled && b.getAttribute('aria-disabled') !== 'true'
    && (
      b.classList.contains('detail-add-to-prompt-btn')
      || /^(Th\xEAm v\xE0o c\xE2u l\u1EC7nh|Add to prompt|X\xE1c nh\u1EADn|Confirm|Ch\u1ECDn|Select)$/i.test(cleanBtnText(b))
      || /^(Th\xEAm v\xE0o c\xE2u l\u1EC7nh|Add to prompt)$/i.test((b.getAttribute('aria-label') || '').normalize('NFC').replace(/\\s+/g, ' ').trim())
    ),
  );
  if (buttons.length !== 1) return { state: 'no-confirm-button' };

  const fingerprint = (u) => u?.match(/\\/asb\\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/)?.[1];
  const uuid = (u) => (
    u?.match(/\\/(?:image|media)\\/([0-9a-f-]{36})(?:[/?#]|$)/i)?.[1]
    || u?.match(/getMediaUrlRedirect\\?name=([0-9a-f-]{36})/i)?.[1]
  )?.toLowerCase();
  const targetId = String(id || '').toLowerCase();
  const extractUrls = (el) => {
    const imgs = el.tagName === 'IMG' ? [el] : [...el.querySelectorAll('img')];
    const bgUrls = [el, ...el.querySelectorAll('.asset-thumbnail,[style*="background"]')]
      .map((e) => getComputedStyle(e).backgroundImage || '')
      .filter((v) => v && v !== 'none');
    return [...imgs.flatMap((i) => [i.currentSrc, i.src, i.getAttribute('src'), i.getAttribute('data-src')]), ...bgUrls].filter(Boolean);
  };
  const matchesTarget = (el) => {
    if (!el) return false;
    const imgs = el.tagName === 'IMG' ? [el] : [...el.querySelectorAll('img')];
    const idEls = [el, el.closest?.('button'), ...el.querySelectorAll('[data-media-id],[data-asset-id],[data-id]'), ...imgs].filter(Boolean);
    const ids = idEls
      .flatMap((e) => ['data-media-id', 'data-asset-id', 'data-id'].map((k) => e.getAttribute?.(k)?.toLowerCase()))
      .filter(Boolean);
    const urls = extractUrls(el);
    return ids.includes(targetId) || urls.some((u) => uuid(u) === targetId || (fp && fingerprint(u) === fp));
  };

  const activeRows = [...root.querySelectorAll('button.asset-item.asset-item-active, button.asset-item[aria-selected="true"], [role="option"][aria-selected="true"]')];
  const detailImgs = [...root.querySelectorAll('img.detail-preview-image, img')].filter((img) =>
    !img.closest('flow-add-menu-asset-item') && visible(img),
  );
  const activeMatched = activeRows.length === 1 && matchesTarget(activeRows[0]);
  const detailMatched = detailImgs.length > 0 && detailImgs.some((img) => matchesTarget(img));
  // Strong identity: the active row names the exact UUID (data-media-id or a
  // /image/<uuid> thumbnail URL), independent of any /asb/ fingerprint.
  const matchesTargetStrong = (el) => {
    if (!el) return false;
    const imgs = el.tagName === 'IMG' ? [el] : [...el.querySelectorAll('img')];
    const idEls = [el, ...el.querySelectorAll('[data-media-id],[data-asset-id],[data-id]'), ...imgs].filter(Boolean);
    const ids = idEls
      .flatMap((e) => ['data-media-id', 'data-asset-id', 'data-id'].map((k) => e.getAttribute?.(k)?.toLowerCase()))
      .filter(Boolean);
    return ids.includes(targetId) || extractUrls(el).some((u) => uuid(u) === targetId);
  };
  const detailFps = detailImgs.flatMap((img) => extractUrls(img)).map(fingerprint).filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);
  // Mounted gallery tiles (outside the picker and composer) that claim a token.
  const promptBox = document.querySelector('flow-prompt-box');
  const galleryOwners = (token) => [...document.querySelectorAll('[data-media-id]')]
    .filter((tile) => !root.contains(tile) && !(promptBox && promptBox.contains(tile)))
    .filter((tile) => {
      const media = /^(IMG|VIDEO)$/.test(tile.tagName) ? [tile] : [...tile.querySelectorAll('img, video')];
      return media.some((m) => [m.currentSrc, m.src, m.getAttribute('src')].some((u) => fingerprint(u) === token));
    })
    .map((tile) => String(tile.getAttribute('data-media-id') || '').toLowerCase());
  const stale = Array.isArray(staleFps) ? staleFps : [];
  const ownedByOtherRow = (token) => findPickerRows(root).some((row) =>
    !matchesTarget(row) && extractUrls(row).some((u) => fingerprint(u) === token));
  // Flow re-serves the selected asset under a FRESH /asb/ token in the detail
  // preview (and then in the bound frame chip) that differs from the gallery
  // tile's token (live 2026-12-06). Accept that token as the exact asset's
  // identity only when: the single active row names the exact UUID, the preview
  // shows exactly one token, that token was not the preview shown before our
  // selection (stale row 0), and no mounted gallery tile of another asset owns it.
  const freshDetailFp = activeMatched && (matchesTargetStrong(activeRows[0]) || Boolean(fp)) && detailFps.length === 1
    && !stale.includes(detailFps[0])
    && !ownedByOtherRow(detailFps[0])
    && !galleryOwners(detailFps[0]).some((owner) => owner !== targetId)
    ? detailFps[0]
    : undefined;

  let verified = false;
  let detailFp;
  if (fp) {
    verified = detailImgs.length > 0
      ? detailMatched && (activeRows.length === 0 || activeMatched)
      : activeMatched;
    if (verified && detailMatched) detailFp = fp;
  } else if (activeMatched) {
    // When expectedAsbFp is unavailable, accept activeMatched unless the visible detail
    // preview image matches a DIFFERENT unselected row's /asb/ token (stale row-0 preview).
    const staleDetailConflict = detailFps.length > 0 && !detailMatched && findPickerRows(root).some((row) => {
      const btn = row.closest?.('button') || row;
      if (activeRows.includes(btn) || matchesTarget(row)) return false;
      return extractUrls(row).some((u) => {
        const rowFp = fingerprint(u);
        return Boolean(rowFp && detailFps.includes(rowFp));
      });
    });
    verified = !staleDetailConflict;
    if (verified) detailFp = freshDetailFp;
  }
  if (!verified && freshDetailFp) {
    verified = true;
    detailFp = freshDetailFp;
  }
  if (!verified) {
    return { state: 'selection-pending' };
  }

  const btn = buttons[0];
  const rect = btn.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  if (forceDomClick) {
    btn.click();
    return { state: 'confirmed', x, y, detailFp };
  }
  return { state: 'ready', x, y, detailFp };
}`;
  async function pollUntil(probe, options) {
    const now = options.now ?? Date.now;
    const sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    const interval = options.intervalMs ?? 300;
    const deadline = now() + options.timeoutMs;
    for (; ; ) {
      if (await probe()) return true;
      if (now() >= deadline) return false;
      await sleep(interval);
    }
  }

  // src/background/flowFrameBinding.ts
  var FLOW_FRAME_BINDING_SRC = `function (mediaId, expectedProjectId, slot, expectedAsbFp) {
  slot = slot || 'start';
  if (!mediaId || typeof mediaId !== 'string') return { ok: false, reason: 'missing-media-id' };
  
  var projectMatch = location.pathname.match(/\\/project\\/([^/]+)(?:\\/|$)/);
  if (!expectedProjectId || !projectMatch || projectMatch[1] !== expectedProjectId) {
    return { ok: false, reason: 'project-mismatch' };
  }

  var promptBoxes = Array.prototype.slice.call(document.querySelectorAll('flow-prompt-box'));
  if (promptBoxes.length !== 1) {
    return { ok: false, reason: promptBoxes.length === 0 ? 'no-prompt-box' : 'ambiguous-prompt-boxes' };
  }
  var promptBox = promptBoxes[0];

  var swapButtons = Array.prototype.slice.call(promptBox.querySelectorAll('button')).filter(function (b) {
    return Array.prototype.slice.call(b.querySelectorAll('i, mat-icon, span, .google-symbols')).some(function (icon) {
      return (icon.textContent || '').trim() === 'swap_horiz';
    });
  });
  if (swapButtons.length !== 1) {
    return { ok: false, reason: 'swap-button-not-found' };
  }
  var swap = swapButtons[0];
  var slotRoot = slot === 'end' ? swap.nextElementSibling : swap.previousElementSibling;
  if (!slotRoot) {
    return { ok: false, reason: 'slot-root-not-found' };
  }

  var slotImgs = Array.prototype.slice.call(slotRoot.querySelectorAll('img'));
  if (slotImgs.length !== 1) {
    return { ok: false, reason: slotImgs.length === 0 ? 'slot-empty' : 'slot-multiple-images' };
  }
  var img = slotImgs[0];
  var src = String(img.currentSrc || img.src || img.getAttribute('src') || '');

  var parseSource = function (value) {
    try {
      var url = new URL(value, location.href);
      return url.protocol === 'https:' && (url.hostname === 'flow-content.google' || url.hostname === 'flow.google.com' || url.hostname === 'lh3.googleusercontent.com') ? url : null;
    } catch (_) { return null; }
  };
  var parsed = parseSource(src);
  if (!parsed) return { ok: false, reason: 'unsupported-source' };
  var directId = img.getAttribute('data-media-id');
  if (directId && directId.toLowerCase() !== mediaId.toLowerCase()) return { ok: false, reason: 'conflicting-media-id' };
  if (parsed.pathname.toLowerCase() === ('/image/' + mediaId).toLowerCase()) return { ok: true };

  // Compare the complete proxy path (allowing optional FIFE sizing suffix like =s1600-rw), never a query value.
  var asbBase = function (p) {
    var m = /^(\\/asb\\/[A-Za-z0-9_-]+)(?:=[A-Za-z0-9_-]+)?$/.exec(String(p || ''));
    return m ? m[1] : null;
  };
  var slotBase = asbBase(parsed.pathname);
  if (!slotBase) {
    return { ok: false, reason: 'no-asb-or-direct-match' };
  }

  var allTiles = Array.prototype.slice.call(document.querySelectorAll('[data-media-id]'));
  var matchingSources = allTiles.filter(function (tile) {
    var tileMedia = /^(IMG|VIDEO)$/.test(tile.tagName) ? [tile] : Array.prototype.slice.call(tile.querySelectorAll('img, video'));
    if (promptBox.contains(tile)) return false;
    return tileMedia.some(function (m) {
      var mSrc = parseSource(String(m.currentSrc || m.src || m.getAttribute('src') || ''));
      if (!mSrc) return false;
      if (mSrc.origin === parsed.origin && mSrc.pathname === parsed.pathname) return true;
      return asbBase(mSrc.pathname) === slotBase;
    });
  });

  if (matchingSources.length === 1 && String(matchingSources[0].getAttribute('data-media-id') || '').toLowerCase() === mediaId.toLowerCase()) {
    return { ok: true };
  }

  // Off-screen virtualized tile, or Flow re-served the same asset under a fresh
  // /asb/ token (picker detail preview / bound chip): if no mounted gallery tile
  // claims this token, accept ONLY an exact match against a verified fingerprint
  // (PROJECT_MEDIA RPC, or the picker preview captured while the exact-UUID row
  // was active). Accepts a single fingerprint or a list of verified fingerprints.
  var expectedFps = (Array.isArray(expectedAsbFp) ? expectedAsbFp : [expectedAsbFp]).filter(function (fp) {
    return typeof fp === 'string' && /^[A-Za-z0-9_-]{20,}$/.test(fp);
  });
  if (
    matchingSources.length === 0
    && expectedFps.some(function (fp) { return slotBase === '/asb/' + fp; })
  ) {
    return { ok: true };
  }

  return { ok: false, reason: matchingSources.length === 0 ? 'source-tile-missing' : 'source-identity-ambiguous' };
}`;

  // src/background/flowFrameFingerprints.ts
  var VERIFIED_FP_TTL_MS = 2 * 60 * 6e4;
  var MAX_ENTRIES = 200;
  var FP_RE = /^[A-Za-z0-9_-]{20,}$/;
  var verified = /* @__PURE__ */ new Map();
  var keyOf = (projectId, mediaId) => `${projectId.toLowerCase()}:${mediaId.toLowerCase()}`;
  function isAsbFingerprint(value) {
    return typeof value === "string" && FP_RE.test(value);
  }
  function rememberVerifiedFrameFps(projectId, mediaId, fps, now = Date.now()) {
    if (!projectId || !mediaId) return;
    const clean = fps.filter(isAsbFingerprint);
    if (clean.length === 0) return;
    const key = keyOf(projectId, mediaId);
    const prev = verified.get(key);
    const merged = [...prev && now - prev.at < VERIFIED_FP_TTL_MS ? prev.fps : [], ...clean].filter((fp, index, all) => all.indexOf(fp) === index).slice(-8);
    verified.delete(key);
    verified.set(key, { fps: merged, at: now });
    while (verified.size > MAX_ENTRIES) {
      const oldest = verified.keys().next().value;
      if (oldest === void 0) break;
      verified.delete(oldest);
    }
  }
  function verifiedFrameFps(projectId, mediaId, extra = [], now = Date.now()) {
    const out = extra.filter(isAsbFingerprint);
    if (projectId && mediaId) {
      const entry = verified.get(keyOf(projectId, mediaId));
      if (entry && now - entry.at < VERIFIED_FP_TTL_MS) out.push(...entry.fps);
    }
    return out.filter((fp, index, all) => all.indexOf(fp) === index);
  }

  // src/background/flowFailureClassifier.ts
  var FLOW_RETRY_DELAYS_MS = [1e4, 3e4];
  var POLICY_RE = /vi phạm|chính sách|policy|policies|unsafe|safety|nội dung (?:bị chặn|nhạy cảm|không phù hợp)|lợi ích của các nhà cung cấp|nhà cung cấp nội dung bên thứ ba|third[- ]?party (?:content|provider)|tôi không thể tạo video[^.\n]*(?:bên thứ ba|câu lệnh|chính sách|hoàn tiền)|chỉnh sửa câu lệnh|edit(?:ing)? (?:your |the )?prompt|copyright|bản quyền|trademark|prominent people|người nổi tiếng|PUBLIC_ERROR_(?:[A-Z_]*(?:UNSAFE|SAFETY|POLICY|PROMINENT|MINOR|CHILD|SEXUAL|VIOLEN|THIRD_PARTY|COPYRIGHT|TRADEMARK|CELEBRITY|LIKENESS|IP_)[A-Z_]*)/i;
  var QUOTA_RE = /hạn mức|quota|rate.?limit|RESOURCE_EXHAUSTED|\bhttp429\b|\b429\b|hết lượt|not enough credits|hết credit|credits? (?:exhausted|remaining: 0)|too many requests|thử lại sau ít phút|PUBLIC_ERROR_[A-Z_]*(?:QUOTA|LIMIT|CREDIT)[A-Z_]*/i;
  var SESSION_RE = /recaptcha|captcha|đăng nhập|sign.?in|session|UNAUTHENTICATED|PERMISSION_DENIED|\bhttp40[13]\b|xác minh|verify you are human|UNUSUAL_ACTIVITY|hoạt động bất thường|tiện ích trình duyệt sửa đổi trang|tiện ích mở rộng.*sửa đổi trang|unusual activity|extensions? modifying (?:the )?page|browser extensions? that modify/i;
  var TIMEOUT_RE = /DEADLINE_EXCEEDED|timed? ?out|timeout|hết thời gian|quá thời gian/i;
  var TRANSIENT_RE = /không thành công|không tạo được|failed|something went wrong|đã xảy ra lỗi|có lỗi xảy ra|\bINTERNAL\b|\bUNAVAILABLE\b|\bhttp5\d\d\b/i;
  function classifyFlowFailure(text, code) {
    const combined = `${code ?? ""} ${text ?? ""}`;
    if (POLICY_RE.test(combined)) return "POLICY";
    if (QUOTA_RE.test(combined)) return "QUOTA";
    if (SESSION_RE.test(combined)) return "SESSION";
    if (TIMEOUT_RE.test(combined)) return "TIMEOUT";
    if (TRANSIENT_RE.test(combined)) return "TRANSIENT";
    return "UNKNOWN";
  }
  var CODE_RE = /\b(PUBLIC_ERROR_[A-Z0-9_]+|RESOURCE_EXHAUSTED|PERMISSION_DENIED|UNAUTHENTICATED|DEADLINE_EXCEEDED|INVALID_ARGUMENT|FAILED_PRECONDITION|UNAVAILABLE)\b/;
  function extractFlowErrorCode(body) {
    if (!body) return void 0;
    const match = CODE_RE.exec(body);
    return match ? match[1] : void 0;
  }
  function planFlowFailureResponse(kind, retriesUsed) {
    if (kind !== "TRANSIENT") return { action: "FAIL" };
    const delayMs = FLOW_RETRY_DELAYS_MS[retriesUsed];
    return delayMs === void 0 ? { action: "FAIL" } : { action: "RETRY", delayMs };
  }
  function formatFlowFailureMessage(details) {
    const raw = details.raw.replace(/\s+/g, " ").replace(/"/g, "'").trim().slice(0, 240);
    return `FLOW_GENERATION_FAILED[${details.kind}]: Google Flow did not create this media. raw="${raw}"${details.code ? ` code=${details.code}` : ""} retries=${details.retries}${details.trace ? ` Trace ${details.trace}` : ""}`;
  }

  // src/background/flowGeneratePacer.ts
  var PACE_CALM_MS = 4500;
  var PACE_MOLASSES_MS = 9e3;
  var POST_COMPLETE_CALM_MS = 3500;
  var POST_COMPLETE_MOLASSES_MS = 8e3;
  var PACE_JITTER_CALM_MS = 2e3;
  var PACE_JITTER_MOLASSES_MS = 3e3;
  var SOFT_DOWNSHIFT_TTL_MS = 10 * 6e4;
  var HARD_HOLD_MS = 0;
  var PACER_STORAGE_KEY = "flowgraph_generate_pacer_v1";
  function sessionStorageAdapter() {
    try {
      return typeof chrome !== "undefined" ? chrome.storage?.session : void 0;
    } catch {
      return void 0;
    }
  }
  var LOCAL_HOLD_RE = /LOCAL_GENERATION_HOLD|local generation hold/i;
  var HARD_UNUSUAL_RE = /PUBLIC_ERROR_UNUSUAL_ACTIVITY|TOO_MUCH_TRAFFIC|hoạt động bất thường|tiện ích trình duyệt sửa đổi trang|unusual activity/i;
  var SOFT_THROTTLE_RE = /USER_REQUESTS_THROTTLED|RESOURCE_EXHAUSTED|\bhttp429\b|\b429\b|QUOTA|hạn mức|rate.?limit/i;
  var FlowGeneratePacer = class {
    calmGapMs;
    molassesGapMs;
    postCompleteCalmMs;
    postCompleteMolassesMs;
    calmJitterMs;
    molassesJitterMs;
    downshiftTtlMs;
    hardHoldMs;
    now;
    sleep;
    random;
    lastSubmitAt = 0;
    lastCompleteAt = 0;
    downshiftedUntil = 0;
    blockedUntil = 0;
    refusalEpoch = 0;
    storage;
    ready;
    writeQueue = Promise.resolve();
    hydrated = false;
    /** Hydrate once before admitting any generation in a new worker. */
    ensureReady() {
      if (!this.ready) {
        this.ready = (async () => {
          try {
            if (!this.storage) return;
            const result = await this.storage.get(PACER_STORAGE_KEY);
            const stored = result[PACER_STORAGE_KEY];
            if (!stored || typeof stored !== "object") return;
            const state = stored;
            for (const key of ["lastSubmitAt", "lastCompleteAt", "downshiftedUntil", "blockedUntil", "refusalEpoch"]) {
              const value = state[key];
              if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
                this[key] = value;
              }
            }
          } catch {
          } finally {
            this.hydrated = true;
          }
        })();
      }
      return this.ready;
    }
    persist() {
      if (!this.storage) return Promise.resolve();
      const snapshot = {
        lastSubmitAt: this.lastSubmitAt,
        ...this.lastCompleteAt > 0 ? { lastCompleteAt: this.lastCompleteAt } : {},
        downshiftedUntil: this.downshiftedUntil,
        blockedUntil: this.blockedUntil,
        refusalEpoch: this.refusalEpoch
      };
      this.writeQueue = this.writeQueue.then(async () => {
        try {
          await this.storage?.set({ [PACER_STORAGE_KEY]: snapshot });
        } catch {
        }
      });
      return this.writeQueue;
    }
    updateState(update) {
      if (this.storage && !this.hydrated) {
        return this.ensureReady().then(() => this.updateState(update));
      }
      update();
      return this.persist();
    }
    /** Record the timestamp at the real submission, not only the turn reservation. */
    recordSubmit() {
      const submittedAt = this.now();
      return this.updateState(() => {
        this.lastSubmitAt = submittedAt;
      });
    }
    /** Record when a provider generation finished so consecutive sequential nodes still breathe. */
    recordComplete() {
      const completedAt = this.now();
      return this.updateState(() => {
        this.lastCompleteAt = completedAt;
      });
    }
    /** Reject queued work after a hard refusal; never replay it when the cooldown ends. */
    admissionCheck() {
      const epoch = this.refusalEpoch;
      return () => {
        const now = this.now();
        if (epoch !== this.refusalEpoch || now < this.blockedUntil) {
          const remainingSec = Math.max(0, Math.ceil((this.blockedUntil - now) / 1e3));
          const suffix = remainingSec > 0 ? ` (${remainingSec}s remaining)` : "";
          throw Object.assign(new Error(`LOCAL_GENERATION_HOLD: local generation hold${suffix}; inspect Google Flow before a new run.`), {
            code: "USER_ACTION_REQUIRED",
            reason: "LOCAL_GENERATION_HOLD",
            retryable: false
          });
        }
      };
    }
    turnQueue = Promise.resolve();
    constructor(options = {}) {
      const deterministicClock = options.now !== void 0 || options.sleep !== void 0;
      this.storage = options.storage ?? sessionStorageAdapter();
      this.calmGapMs = options.calmGapMs ?? PACE_CALM_MS;
      this.molassesGapMs = options.molassesGapMs ?? PACE_MOLASSES_MS;
      this.postCompleteCalmMs = options.postCompleteCalmMs ?? POST_COMPLETE_CALM_MS;
      this.postCompleteMolassesMs = options.postCompleteMolassesMs ?? POST_COMPLETE_MOLASSES_MS;
      this.calmJitterMs = options.calmJitterMs ?? (deterministicClock ? 0 : PACE_JITTER_CALM_MS);
      this.molassesJitterMs = options.molassesJitterMs ?? (deterministicClock ? 0 : PACE_JITTER_MOLASSES_MS);
      this.downshiftTtlMs = options.downshiftTtlMs ?? SOFT_DOWNSHIFT_TTL_MS;
      this.hardHoldMs = options.hardHoldMs ?? HARD_HOLD_MS;
      this.now = options.now ?? (() => Date.now());
      this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
      this.random = options.random ?? (() => Math.random());
    }
    /** Current minimum spacing between consecutive generate submissions. */
    currentGapMs() {
      return this.now() < this.downshiftedUntil ? this.molassesGapMs : this.calmGapMs;
    }
    /** Current minimum breathing room after a node finishes before the next node starts. */
    currentPostCompleteGapMs() {
      return this.now() < this.downshiftedUntil ? this.postCompleteMolassesMs : this.postCompleteCalmMs;
    }
    sampleJitterMs() {
      const maxJitter = this.now() < this.downshiftedUntil ? this.molassesJitterMs : this.calmJitterMs;
      if (maxJitter <= 0) return 0;
      const raw = this.random();
      const clamped = Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0;
      return Math.floor(clamped * maxJitter);
    }
    /** Wait until it is safe to submit the next generate request, preserving abort checks. */
    async waitTurn(checkAborted) {
      await this.ensureReady();
      const checkAdmission = this.admissionCheck();
      const check = () => {
        checkAborted?.();
        checkAdmission();
      };
      let waitedMs = 0;
      const prev = this.turnQueue;
      let release;
      this.turnQueue = new Promise((resolve) => {
        release = resolve;
      });
      try {
        await prev.catch(() => void 0);
        check();
        const now = this.now();
        const submitRemaining = this.lastSubmitAt > 0 ? Math.max(0, this.currentGapMs() - (now - this.lastSubmitAt)) : 0;
        const completeRemaining = this.lastCompleteAt > 0 ? Math.max(0, this.currentPostCompleteGapMs() - (now - this.lastCompleteAt)) : 0;
        const baseWait = Math.max(submitRemaining, completeRemaining);
        if (baseWait > 0) {
          waitedMs = baseWait + this.sampleJitterMs();
          const CHUNK_MS = 250;
          let remaining = waitedMs;
          while (remaining > 0) {
            check();
            const step = Math.min(remaining, CHUNK_MS);
            await this.sleep(step);
            remaining -= step;
          }
          check();
        }
        check();
        await this.recordSubmit();
        check();
        return waitedMs;
      } finally {
        release();
      }
    }
    /** Auto-downshift to Molasses (~9s) spacing when Flow signals soft throttle or hard gate. */
    observeError(error) {
      const message = error instanceof Error ? `${String(error.code ?? "")} ${String(error.reason ?? "")} ${error.message}` : String(error ?? "");
      if (LOCAL_HOLD_RE.test(message)) return Promise.resolve();
      const hardRefusal = HARD_UNUSUAL_RE.test(message);
      if (!hardRefusal && !SOFT_THROTTLE_RE.test(message)) return Promise.resolve();
      const now = this.now();
      const downshiftUntil = now + this.downshiftTtlMs;
      const holdUntil = now + this.hardHoldMs;
      return this.updateState(() => {
        if (hardRefusal) {
          this.refusalEpoch += 1;
          this.blockedUntil = Math.max(this.blockedUntil, holdUntil);
        }
        this.downshiftedUntil = Math.max(this.downshiftedUntil, downshiftUntil);
      });
    }
    /** Reset pacing state (intended for tests). */
    reset() {
      return this.updateState(() => {
        this.lastSubmitAt = 0;
        this.lastCompleteAt = 0;
        this.downshiftedUntil = 0;
        this.blockedUntil = 0;
        this.refusalEpoch += 1;
      });
    }
  };
  var flowGeneratePacer = new FlowGeneratePacer();

  // src/background/swSyncTypes.ts
  var SYNC_WRITE_TYPES = /* @__PURE__ */ new Set([
    "FLOWGRAPH_SYNC_SET_PROMPT",
    "FLOWGRAPH_SYNC_SET_MODE",
    "FLOWGRAPH_SYNC_SET_MODEL",
    "FLOWGRAPH_SYNC_SET_ASPECT_RATIO",
    "FLOWGRAPH_SYNC_SET_BATCH",
    "FLOWGRAPH_SYNC_SET_BATCH_COUNT",
    "FLOWGRAPH_SYNC_SET_DURATION",
    "FLOWGRAPH_SYNC_SET_SEED",
    "FLOWGRAPH_SYNC_SET_RESOLUTION",
    "FLOWGRAPH_SYNC_BIND_MEDIA",
    "FLOWGRAPH_SYNC_START_FRAME",
    "FLOWGRAPH_SYNC_END_FRAME",
    "FLOWGRAPH_SYNC_REFERENCE_MEDIA",
    "FLOWGRAPH_SYNC_GENERATE",
    "FLOWGRAPH_SYNC_CANCEL"
  ]);
  var SYNC_RELAY_TYPES = /* @__PURE__ */ new Set(["FLOWGRAPH_SYNC_EVENT", "FLOWGRAPH_SYNC_STATE"]);
  var SYNC_FOREGROUND_TYPES = /* @__PURE__ */ new Set([]);
  function isSyncRelayMessage(message) {
    const type = message?.type;
    return typeof type === "string" && (SYNC_WRITE_TYPES.has(type) || SYNC_RELAY_TYPES.has(type));
  }

  // src/background/swFocusTelemetry.ts
  var FOCUS_TELEMETRY_REQUEST_TYPES = /* @__PURE__ */ new Set([
    "FLOWGRAPH_PROJECT_SELECT",
    "FLOWGRAPH_MEDIA_UPLOAD",
    "FLOWGRAPH_MEDIA_STATUS",
    "FLOWGRAPH_MEDIA_DOWNLOAD",
    "FLOWGRAPH_GENERATE"
  ]);
  var activeProviderFocusActivities = /* @__PURE__ */ new Map();
  async function withProviderFocusTelemetry(findFlowTab2, action, requestId, sender, task) {
    const provider = await findFlowTab2().catch(() => void 0);
    const sourceTab = sender.tab;
    const activity = {
      id: crypto.randomUUID(),
      action,
      requestId,
      startedAt: Date.now(),
      sourceTabId: sourceTab?.id,
      sourceWindowId: sourceTab?.windowId,
      sourceUrl: sourceTab?.url,
      providerTabId: provider?.id,
      providerWindowId: provider?.windowId,
      reported: false
    };
    activeProviderFocusActivities.set(activity.id, activity);
    try {
      return await task();
    } finally {
      activeProviderFocusActivities.delete(activity.id);
    }
  }
  async function emitFocusTelemetry(activity, activatedTabId) {
    const durationMs = Math.max(0, Date.now() - activity.startedAt);
    const payload = {
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      code: "SUSPECTED_FOCUS_STEAL",
      action: activity.action,
      requestId: activity.requestId,
      durationMs,
      fromTabId: activity.sourceTabId,
      toTabId: activatedTabId,
      providerTabId: activity.providerTabId,
      windowId: activity.providerWindowId ?? activity.sourceWindowId,
      message: `Google Flow became the active tab while automatic provider action "${activity.action}" was running.`
    };
    console.info(`[FlowGraph Focus Telemetry] ${payload.message} ${JSON.stringify(payload)}`);
    await chrome.runtime.sendMessage({
      type: "FLOWGRAPH_FOCUS_TELEMETRY",
      requestId: `sw:focus:${activity.id}`,
      payload
    }).catch(() => {
    });
  }
  function installFocusTelemetryListener() {
    chrome.tabs.onActivated.addListener((activeInfo) => {
      for (const activity of activeProviderFocusActivities.values()) {
        if (activity.reported) continue;
        if (activity.providerTabId === void 0 || activeInfo.tabId !== activity.providerTabId) continue;
        if (activity.sourceTabId === void 0 || activity.sourceTabId === activeInfo.tabId) continue;
        if (activity.sourceWindowId !== void 0 && activity.providerWindowId !== void 0 && activity.sourceWindowId !== activity.providerWindowId) continue;
        activity.reported = true;
        void emitFocusTelemetry(activity, activeInfo.tabId);
      }
    });
  }

  // src/background/swProviderClient.ts
  function providerError(status, body) {
    const code = String(body?.error?.code ?? "");
    const message = String(body?.error?.message ?? `${status}`);
    const combined = `${code} ${message}`;
    if (combined.includes("PUBLIC_ERROR_UNUSUAL_ACTIVITY")) {
      const err = bridgeError("PROVIDER_ERROR", message || code, false);
      err.reason = "PUBLIC_ERROR_UNUSUAL_ACTIVITY";
      return err;
    }
    if (combined.includes("reCAPTCHA")) {
      return bridgeError("CAPTCHA_REQUIRED", message || "reCAPTCHA evaluation failed", true);
    }
    if (status === 401) {
      flowSession.clearSession();
      return bridgeError("AUTH_EXPIRED", "Google Flow session expired. Refresh the Flow tab and retry.", true);
    }
    if (status === 403) {
      if (combined.includes("CREDIT") || combined.includes("QUOTA")) {
        return bridgeError("CREDIT_EXHAUSTED", message || code, false);
      }
      if (combined.startsWith("PUBLIC_ERROR_") || combined.includes("PERMISSION_DENIED")) {
        return bridgeError("PROVIDER_ERROR", message || code, false);
      }
    }
    if (combined.includes("INVALID_ARGUMENT") || combined.includes("Unknown name") || combined.includes("Unknown field")) {
      return bridgeError("INVALID_INPUT", message || code, false);
    }
    return bridgeError("PROVIDER_ERROR", message || `HTTP ${status}`, status >= 500);
  }
  async function aisandboxFetch(path, body, timeoutMs = REQUEST_TIMEOUT_MS) {
    await flowSession.ensureSession();
    const response = await timeoutable(
      fetch(`${AISANDBOX_BASE}/${path}`, {
        method: "POST",
        headers: flowSession.bearerHeaders(),
        body: JSON.stringify(body)
      }),
      timeoutMs
    );
    const text = await response.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
    }
    if (!response.ok) throw providerError(response.status, json);
    return json;
  }
  async function fxApiGet(path) {
    const response = await timeoutable(
      fetch(`${FX_API_BASE}/${path}`, { method: "GET", credentials: "include" }),
      REQUEST_TIMEOUT_MS
    );
    const json = await response.json().catch(() => null);
    if (!response.ok) throw providerError(response.status, null);
    return json;
  }
  async function fxApiPost(path, body) {
    await flowSession.ensureSession();
    const response = await timeoutable(
      fetch(`${FX_API_BASE}/${path}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }),
      REQUEST_TIMEOUT_MS
    );
    const json = await response.json().catch(() => null);
    if (!response.ok && !json) throw providerError(response.status, json);
    return json;
  }
  async function recaptchaToken(projectId, action = "FLOW_GENERATE") {
    const expectedProjectId = projectId.trim();
    const tab = await flowSession.findFlowTab(expectedProjectId || void 0);
    if (!tab || tab.id === void 0) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
    if (expectedProjectId && tab.url) {
      const tabProjectId = projectIdFromUrl(tab.url);
      if (tabProjectId && tabProjectId.toLowerCase() !== expectedProjectId.toLowerCase()) {
        throw bridgeError(
          "PROJECT_MISMATCH",
          `Flow tab is open on project ${tabProjectId}, expected ${expectedProjectId}.`,
          false
        );
      }
    }
    const results = await timeoutable(
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        world: "MAIN",
        args: [FLOW_SITEKEY, action],
        func: async (sitekey, actionName) => {
          const pageWindow = window;
          const execute = pageWindow.grecaptcha?.enterprise?.execute;
          if (!execute) {
            return { ok: false, message: "reCAPTCHA Enterprise widget is not ready on the Google Flow page." };
          }
          try {
            const token = await execute(sitekey, { action: actionName });
            return token ? { ok: true, token } : { ok: false, message: "reCAPTCHA returned an empty token." };
          } catch (error) {
            return { ok: false, message: error instanceof Error ? error.message : "reCAPTCHA execution failed" };
          }
        }
      }),
      2e4
    );
    const reply = results?.[0]?.result;
    if (!reply?.ok || !reply.token) {
      throw bridgeError("CAPTCHA_REQUIRED", reply?.message ?? "reCAPTCHA token unavailable", true);
    }
    return reply.token;
  }

  // src/background/service-worker.ts
  var EXTEND_ENGAGE_ATTEMPTS = 3;
  var activeGenerateNetworkListener;
  var PROJECT_MEDIA_INDEX_CACHE_TTL_MS = 9e4;
  var cachedProjectMediaBaseline = null;
  function rememberProjectMediaBaseline(projectId, refs) {
    if (!cachedProjectMediaBaseline || cachedProjectMediaBaseline.projectId !== projectId) return;
    const existing = new Set(cachedProjectMediaBaseline.entries.map((entry) => entry.mediaId.toLowerCase()));
    const nextEntries = [...cachedProjectMediaBaseline.entries];
    let added = false;
    for (const ref of refs) {
      if (!ref?.mediaId) continue;
      const key = ref.mediaId.toLowerCase();
      if (existing.has(key)) continue;
      existing.add(key);
      nextEntries.push({
        mediaId: ref.mediaId,
        mediaType: ref.type === "VIDEO" ? "VIDEO" : "IMAGE",
        prompt: "",
        previewUrl: ref.previewUrl,
        thumbnailUrl: ref.previewUrl
      });
      added = true;
    }
    if (added) {
      cachedProjectMediaBaseline = {
        projectId,
        at: Date.now(),
        entries: nextEntries
      };
    }
  }
  try {
    if (typeof chrome !== "undefined" && chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
      void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {
      });
    }
  } catch {
  }
  var ensureSession = () => flowSession.ensureSession();
  var bearerHeaders = () => flowSession.bearerHeaders();
  var findFlowTab = (expectedProjectId) => flowSession.findFlowTab(expectedProjectId);
  var ensureFlowContentScript = (tabId) => flowSession.ensureFlowContentScript(tabId);
  var pingFlowTab = () => flowSession.pingFlowTab();
  var broadcastCurrentFlow = () => flowSession.broadcastCurrentFlow();
  var withProviderFocusTelemetry2 = (action, requestId, sender, task) => withProviderFocusTelemetry(findFlowTab, action, requestId, sender, task);
  installFocusTelemetryListener();
  async function generateApi(payload, requestId) {
    throwIfGenerationAborted(requestId);
    const token = await recaptchaToken(payload.projectId);
    throwIfGenerationAborted(requestId);
    const withToken = { ...payload, recaptchaToken: token };
    const body = buildRequestPayload(withToken);
    const json = await aisandboxFetch(endpointFor(payload), body);
    throwIfGenerationAborted(requestId);
    const media = json.media?.[0];
    if (!media?.name) throw bridgeError("MEDIA_FAILED", "Provider returned no media id", false);
    emitGenerateProgress(requestId, media.name);
    const imageFife = media.image?.generatedImage?.fifeUrl;
    const previewUrl = imageFife ? await resolveMediaUrl(media.name, "IMAGE").catch(() => imageFife) : void 0;
    const isImageOutput = payload.kind === "t2i" || payload.kind === "imageUpscale";
    return completeGenerate(requestId, {
      mediaId: media.name,
      type: isImageOutput ? "IMAGE" : "VIDEO",
      projectId: media.projectId ?? payload.projectId,
      workflowId: media.workflowId ?? json.workflows?.[0]?.name,
      previewUrl
    }, payload.projectId);
  }
  function emitGenerateProgress(requestId, mediaId) {
    if (!requestId || !mediaId) return;
    trackGenerationMedia(requestId, mediaId);
    try {
      void chrome.runtime.sendMessage({
        type: GENERATE_PROGRESS_TYPE,
        requestId,
        mediaId
      });
    } catch {
    }
  }
  async function completeGenerate(requestId, result, projectId) {
    emitGenerateProgress(requestId, result.mediaId);
    return finalizeGenerateAgainstAbort(requestId, result, (mediaId) => handleCancel({ projectId, mediaId }));
  }
  var flowBatch = createFlowBatchGenerate({
    findFlowTab,
    recaptchaToken,
    completeGenerate,
    emitGenerateProgress,
    cancelMedia: (projectId, mediaId) => handleCancel({ projectId, mediaId }),
    recordT2iBatchDiagnostic,
    pacer: flowGeneratePacer
  });
  async function resolveMediaUrl(mediaId, mediaType, expectedProjectId) {
    const tab = await findFlowTab(expectedProjectId);
    if (expectedProjectId && projectIdFromUrl(tab?.url ?? "") !== expectedProjectId) {
      throw bridgeError("PROJECT_MISMATCH", "Media source recovery must stay in the exact Flow project.", false);
    }
    if (!tab || tab.id === void 0) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
    if (mediaType === "VIDEO") {
      return timeoutable(
        resolveVideoUrlViaDebugger(tab.id, tab.url, mediaId),
        DOWNLOAD_RESOLVE_BUDGET_MS
      );
    }
    const results = await timeoutable(
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        world: "MAIN",
        args: [mediaId, expectedProjectId ?? projectIdFromUrl(tab.url ?? "")],
        func: async (id, projectId) => {
          const cleanProj = String(projectId || "").replace(/[^a-zA-Z0-9_-]/g, "");
          if (!cleanProj || !new RegExp(`^(?:/u/\\d+)?/project/${cleanProj}(?:/|$)`).test(location.pathname)) return { ok: false };
          const toAbsoluteUrl = (raw) => {
            const trimmed = String(raw || "").trim();
            if (!trimmed) return null;
            try {
              return new URL(trimmed, location.href).href;
            } catch {
              return null;
            }
          };
          const el = document.querySelector(`[data-media-id="${id}"]`);
          if (el) {
            const img = el.tagName === "IMG" ? el : el.querySelector("img");
            const s = img ? toAbsoluteUrl(img.currentSrc || img.src || img.getAttribute("src")) : null;
            if (s) return { ok: true, url: s };
          }
          const editorImg = Array.from(document.querySelectorAll("img")).find((i) => {
            try {
              const url = new URL(i.currentSrc || i.src, location.href);
              return url.protocol === "https:" && url.hostname === "flow-content.google" && new RegExp(`^/image/${id}(?:=[a-z0-9_-]+)?$`, "i").test(url.pathname);
            } catch {
              return false;
            }
          });
          if (editorImg) {
            const s = toAbsoluteUrl(editorImg.currentSrc || editorImg.src || editorImg.getAttribute("src"));
            if (s) return { ok: true, url: s };
          }
          return { ok: false, message: "Could not find a same-origin /asb/ URL for this media on the Flow page." };
        }
      }),
      DOWNLOAD_TIMEOUT_MS
    );
    const reply = results?.[0]?.result;
    if (!reply?.ok || !reply.url) throw bridgeError("MEDIA_FAILED", reply?.message ?? "Could not resolve media url", false);
    return reply.url;
  }
  async function ensureInputReachable(target) {
    if (target.tabId !== void 0 && typeof chrome !== "undefined" && chrome.tabs?.get) {
      try {
        const tab = await chrome.tabs.get(target.tabId);
        if (tab?.active) {
          const win = tab.windowId !== void 0 && chrome.windows?.get ? await chrome.windows.get(tab.windowId).catch(() => void 0) : void 0;
          if (!win || win.focused) return;
        }
      } catch {
      }
    }
    await chrome.debugger.sendCommand(target, "Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => void 0);
    markFlowFocusEmulationEnabled(target.tabId);
  }
  async function ensureFlowProjectComposerReady(tab, projectId, timeoutMs = 45e3) {
    if (tab.id === void 0) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
    const tabId = tab.id;
    const projectUrl = flowProjectUrlForTab(tab.url ?? "", projectId);
    let current = tab;
    if ((current.url ?? "").includes("/edit/")) {
      current = await chrome.tabs.update(tabId, { url: projectUrl });
    } else if ((current.url ?? "").includes("/scene/")) {
      current = await chrome.tabs.update(tabId, { url: projectUrl });
    }
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      current = await chrome.tabs.get(tabId);
      const liveProjectId = projectIdFromUrl(current.url ?? "");
      if (liveProjectId && liveProjectId !== projectId) {
        throw bridgeError(
          "PROJECT_MISMATCH",
          `Flow tab project ${liveProjectId} does not match generation project ${projectId}.`,
          false
        );
      }
      if ((current.url ?? "").includes(`/project/${projectId}`) && !(current.url ?? "").includes("/edit/") && !(current.url ?? "").includes("/scene/")) {
        await dismissFlowOnboardingPopup(tabId);
        const ready = await chrome.scripting.executeScript({
          target: { tabId },
          func: () => {
            const blockingChangelog = Array.from(
              document.querySelectorAll('dialog[open], [role="dialog"], [aria-modal="true"]')
            ).some((el) => {
              const rect = el.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0 && Boolean(
                el.querySelector(
                  'iframe[src*="/flow/changelogs/"], iframe[title*="Nh\u1EADt k\xFD thay \u0111\u1ED5i" i], iframe[title*="Changelog" i]'
                )
              );
            });
            if (blockingChangelog) return false;
            const editor = document.querySelector('[data-slate-editor="true"][contenteditable="true"]') || document.querySelector('.ProseMirror[contenteditable="true"]') || document.querySelector('[role="textbox"][contenteditable="true"]');
            const settings = document.querySelector("button.settings-trigger-button") || Array.from(document.querySelectorAll("button")).find((button) => {
              const aria = (button.getAttribute("aria-label") || "").toLowerCase();
              return button.getAttribute("aria-haspopup") === "menu" && (aria.includes("settings") || aria.includes("c\xE0i \u0111\u1EB7t") || /video|image/i.test(button.textContent || ""));
            });
            return Boolean(editor && settings);
          }
        }).then((results) => Boolean(results?.[0]?.result)).catch(() => false);
        if (ready) return current;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw bridgeError(
      "UI_NOT_READY",
      "Google Flow project composer did not become ready after leaving the media editor.",
      true
    );
  }
  async function tryResolveVideoOnGalleryViaDebugger(params) {
    const {
      tabId,
      target,
      projectId,
      mediaId,
      downloadToDisk,
      captureForStitch,
      upscaleResolution,
      evalOnPage,
      clickAt
    } = params;
    const initialPath = await evalOnPage("location.pathname") ?? "";
    if (!initialPath.includes("/project/" + projectId) || initialPath.includes("/edit/")) {
      console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "not-on-gallery" }));
      return void 0;
    }
    let entries = [];
    try {
      const rpcRes = await timeoutable(runFlowBatchPageRpc({
        tabId,
        rpcId: FLOW_BATCH_RPC.PROJECT_MEDIA,
        fReq: buildFlowProjectMediaRequest(projectId),
        maxText: 12e6
      }), 6e3);
      const rpcPayload = firstFlowBatchPayload(rpcRes.text, FLOW_BATCH_RPC.PROJECT_MEDIA);
      entries = extractProviderProjectMediaIndex(rpcPayload, projectId);
    } catch {
      console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "rpc-error" }));
      return void 0;
    }
    const normalizedId = mediaId.toLowerCase();
    const targetEntry = entries.find((e) => e.mediaType === "VIDEO" && e.mediaId === normalizedId);
    const fp = asbFingerprint(targetEntry?.thumbnailUrl ?? "");
    if (!fp) {
      console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "missing-fp" }));
      return void 0;
    }
    const sameFpVideos = entries.filter(
      (e) => e.mediaType === "VIDEO" && asbFingerprint(e.thumbnailUrl ?? "") === fp
    );
    if (sameFpVideos.length !== 1) {
      console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "ambiguous-fp" }));
      return void 0;
    }
    let tileCenter = null;
    for (let probe = 0; probe < 4; probe += 1) {
      const tileCenterRes = await chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN",
        args: [projectId, fp],
        func: (pid, targetFp) => {
          if (!location.pathname.includes("/project/" + pid) || location.pathname.includes("/edit/")) return null;
          const re = /\/asb\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/;
          const matches = Array.from(document.querySelectorAll("flow-video-tile")).filter((tile2) => {
            const img = tile2.querySelector("img");
            const src = img?.currentSrc || img?.getAttribute("src") || "";
            return src.match(re)?.[1] === targetFp;
          });
          if (matches.length !== 1) return null;
          const tile = matches[0];
          tile.scrollIntoView?.({ block: "center", inline: "center" });
          const r = tile.getBoundingClientRect();
          if (r.width < 10 || r.height < 10) return null;
          return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
        }
      }).catch(() => void 0);
      tileCenter = tileCenterRes?.[0]?.result ?? null;
      if (tileCenter) break;
      if (probe < 3) await new Promise((r) => setTimeout(r, 500));
    }
    if (!tileCenter) {
      console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "tile-not-found" }));
      return void 0;
    }
    await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: tileCenter.x,
      y: tileCenter.y
    }).catch(() => void 0);
    await new Promise((r) => setTimeout(r, 350));
    const actionPointRes = await chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      args: [projectId, fp],
      func: (pid, targetFp) => {
        if (!location.pathname.includes("/project/" + pid) || location.pathname.includes("/edit/")) return null;
        const re = /\/asb\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/;
        const matches = Array.from(document.querySelectorAll("flow-video-tile")).filter((tile2) => {
          const img = tile2.querySelector("img");
          const src = img?.currentSrc || img?.getAttribute("src") || "";
          return src.match(re)?.[1] === targetFp;
        });
        if (matches.length !== 1) return null;
        const tile = matches[0];
        const buttons = Array.from(tile.querySelectorAll("button")).filter((b) => {
          const r2 = b.getBoundingClientRect();
          return r2.width > 2 && r2.height > 2 && !b.disabled;
        });
        const iconText = (b) => (b.querySelector("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")?.textContent || "").trim();
        const pick = buttons.find((b) => /^(Download media|Tải nội dung nghe nhìn xuống|Download|Tải xuống)$/i.test((b.getAttribute("aria-label") || "").trim())) || buttons.find((b) => iconText(b) === "download") || buttons.find((b) => iconText(b) === "more_vert" || /Khác|More options|Tuỳ chọn khác|Tùy chọn khác|\bMore\b/i.test((b.innerText || "") + " " + (b.getAttribute("aria-label") || "")));
        if (!pick) return null;
        const r = pick.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      }
    }).catch(() => void 0);
    const actionPoint = actionPointRes?.[0]?.result ?? null;
    if (!actionPoint) {
      console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "action-button-missing" }));
      return void 0;
    }
    let galleryHookInstalled = false;
    let gallerySignedUrl = "";
    const downloadsBefore = downloadToDisk || captureForStitch ? new Set((await chrome.downloads.search({ limit: 50, orderBy: ["-startTime"] })).map((item) => item.id)) : /* @__PURE__ */ new Set();
    const isGallerySignedVideo = (url) => /\/video\/[0-9a-f-]{20,}\?/i.test(url) && !/\.gif/i.test(url);
    const onGalleryDebuggerEvent = (source, method, params2) => {
      if (captureForStitch || gallerySignedUrl || source.tabId !== tabId || method !== "Network.requestWillBeSent") return;
      const url = params2?.request?.url ?? "";
      if (isGallerySignedVideo(url)) gallerySignedUrl = url;
    };
    chrome.debugger.onEvent.addListener(onGalleryDebuggerEvent);
    const onGalleryPausedCopy = (source, method, params2) => {
      if (captureForStitch || downloadToDisk || source.tabId !== tabId || method !== "Fetch.requestPaused") return;
      const p = params2;
      const reqId = p?.requestId;
      if (!reqId) return;
      const url = p?.request?.url ?? "";
      if (isGallerySignedVideo(url)) gallerySignedUrl = url;
      void chrome.debugger.sendCommand(target, "Fetch.failRequest", { requestId: reqId, errorReason: "Aborted" }).catch(() => void 0);
    };
    chrome.debugger.onEvent.addListener(onGalleryPausedCopy);
    const onGallerySuppressedDownload = (item) => {
      if (!captureForStitch || downloadToDisk) return;
      if ((item.url || "").startsWith("blob:https://flow.google.com/") && !downloadsBefore.has(item.id)) {
        void chrome.downloads.cancel(item.id).catch(() => void 0);
        void chrome.downloads.erase({ id: item.id }).catch(() => void 0);
      }
    };
    if (captureForStitch && !downloadToDisk && chrome.downloads?.onCreated) {
      chrome.downloads.onCreated.addListener(onGallerySuppressedDownload);
    }
    let galleryCaptureFailed = false;
    const checkGalleryUiDownload = async () => {
      if (!downloadToDisk && !captureForStitch) return void 0;
      if (captureForStitch) {
        const result = await chrome.scripting.executeScript({
          target: { tabId },
          world: "MAIN",
          args: [projectId],
          func: async (pid) => {
            const state = window.__fgGalleryStitchCapture;
            if (!state || state.pid !== pid || !location.pathname.includes("/project/" + pid) || location.pathname.includes("/edit/")) {
              return { error: "Gallery context changed during video capture" };
            }
            if (!state.blobs.length) {
              if (state.pending.length) {
                await Promise.race([Promise.allSettled(state.pending), new Promise((resolve) => setTimeout(resolve, 250))]);
              }
              if (!state.blobs.length) return { pending: true };
            }
            const valid = [];
            for (const blob2 of state.blobs) {
              if (blob2.size < 1e3 || blob2.size > 128 * 1024 * 1024) continue;
              const header = new Uint8Array(await blob2.slice(0, 12).arrayBuffer());
              if (header.length < 12 || header[4] !== 102 || header[5] !== 116 || header[6] !== 121 || header[7] !== 112) continue;
              valid.push({ blob: blob2, buffer: new Uint8Array(await blob2.arrayBuffer()) });
            }
            const unique = [];
            for (const candidate of valid) {
              if (!unique.some((existing) => existing.buffer.byteLength === candidate.buffer.byteLength && existing.buffer.every((b, i) => b === candidate.buffer[i]))) {
                unique.push(candidate);
              }
            }
            if (!unique.length) return { pending: true };
            if (unique.length !== 1) return { error: "Ambiguous MP4 Blob count in gallery capture" };
            const { blob, buffer } = unique[0];
            const chunks = [];
            for (let start = 0; start < buffer.length; start += 32768) {
              chunks.push(String.fromCharCode(...buffer.subarray(start, start + 32768)));
            }
            return { base64: btoa(chunks.join("")), bytes: blob.size };
          }
        }).catch(() => void 0);
        const captured = result?.[0]?.result;
        if (captured?.error) {
          galleryCaptureFailed = true;
          return void 0;
        }
        if (captured?.pending) return void 0;
        if (!captured?.base64 || !captured.bytes) return void 0;
        return "data:video/mp4;base64," + captured.base64;
      }
      const fresh = (await chrome.downloads.search({ limit: 50, orderBy: ["-startTime"] })).filter((item2) => !downloadsBefore.has(item2.id) && (item2.url || "").startsWith("blob:https://flow.google.com/") && item2.mime === "video/mp4");
      if (fresh.length > 1) {
        galleryCaptureFailed = true;
        return void 0;
      }
      if (fresh.length !== 1) return void 0;
      const item = fresh[0];
      if (item?.state === "interrupted") {
        galleryCaptureFailed = true;
        return void 0;
      }
      return item?.state === "complete" ? "download-id:" + item.id : void 0;
    };
    const hasVisibleMenu = async () => {
      const res = await chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN",
        func: () => Array.from(document.querySelectorAll('mat-menu-item,[role="menuitem"]')).some((x) => {
          const r = x.getBoundingClientRect();
          return r.width > 2 && r.height > 2;
        })
      }).catch(() => void 0);
      return res?.[0]?.result === true;
    };
    const hasResolutionMenuItem = async () => {
      const res = await chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN",
        func: () => Array.from(document.querySelectorAll('mat-menu-item,[role="menuitem"]')).some((x) => {
          const r = x.getBoundingClientRect();
          return r.width > 2 && r.height > 2 && /\b(?:720p|1080p|4k)\b/i.test(x.textContent || "");
        })
      }).catch(() => void 0);
      return res?.[0]?.result === true;
    };
    const closeOpenMenus = async () => {
      await chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN",
        func: () => {
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        }
      }).catch(() => void 0);
    };
    try {
      if (captureForStitch) {
        galleryHookInstalled = await installStitchBlobCaptureHook(tabId, "__fgGalleryStitchCapture", "gallery", projectId);
        if (!galleryHookInstalled) {
          console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "capture-hook-failed" }));
          return void 0;
        }
      }
      if (!downloadToDisk && !captureForStitch) {
        await debuggerSendCommand(target, "Network.enable").catch(() => {
        });
        await chrome.debugger.sendCommand(target, "Fetch.enable", {
          patterns: [{ urlPattern: "https://flow-content.google/video/*", requestStage: "Request" }]
        }).catch(() => {
        });
      }
      await clickAt(actionPoint.x, actionPoint.y);
      await new Promise((r) => setTimeout(r, 500));
      if (!await hasVisibleMenu()) {
        await chrome.scripting.executeScript({
          target: { tabId },
          world: "MAIN",
          args: [projectId, fp],
          func: (pid, targetFp) => {
            if (!location.pathname.includes("/project/" + pid) || location.pathname.includes("/edit/")) return false;
            const re = /\/asb\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/;
            const matches = Array.from(document.querySelectorAll("flow-video-tile")).filter((tile2) => {
              const img = tile2.querySelector("img");
              const src = img?.currentSrc || img?.getAttribute("src") || "";
              return src.match(re)?.[1] === targetFp;
            });
            if (matches.length !== 1) return false;
            const tile = matches[0];
            const buttons = Array.from(tile.querySelectorAll("button")).filter((b) => {
              const r = b.getBoundingClientRect();
              return r.width > 2 && r.height > 2 && !b.disabled;
            });
            const iconText = (b) => (b.querySelector("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")?.textContent || "").trim();
            const pick = buttons.find((b) => /^(Download media|Tải nội dung nghe nhìn xuống|Download|Tải xuống)$/i.test((b.getAttribute("aria-label") || "").trim())) || buttons.find((b) => iconText(b) === "download") || buttons.find((b) => iconText(b) === "more_vert" || /Khác|More options|Tuỳ chọn khác|Tùy chọn khác|\bMore\b/i.test((b.innerText || "") + " " + (b.getAttribute("aria-label") || "")));
            if (!pick) return false;
            pick.click();
            return true;
          }
        }).catch(() => void 0);
        await new Promise((r) => setTimeout(r, 500));
      }
      for (let hop = 0; hop < 2; hop += 1) {
        const submenuRes = await chrome.scripting.executeScript({
          target: { tabId },
          world: "MAIN",
          func: () => {
            const items = Array.from(document.querySelectorAll('mat-menu-item,[role="menuitem"]')).filter((x) => {
              const r2 = x.getBoundingClientRect();
              return r2.width > 2 && r2.height > 2 && !x.hasAttribute("disabled") && x.getAttribute("aria-disabled") !== "true";
            });
            if (items.some((x) => /\b(?:720p|1080p|4k)\b/i.test(x.textContent || ""))) {
              return { alreadyHasResolution: true };
            }
            const dl = items.find(
              (x) => (x.querySelector("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")?.textContent || "").trim() === "download" || /\b(download|tải xuống)\b|tải nội dung nghe nhìn xuống/i.test((x.textContent || "").normalize("NFC"))
            );
            if (!dl) return null;
            const r = dl.getBoundingClientRect();
            return { alreadyHasResolution: false, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
          }
        }).catch(() => void 0);
        const step = submenuRes?.[0]?.result;
        if (!step || step.alreadyHasResolution || step.x === void 0 || step.y === void 0) break;
        await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
          type: "mouseMoved",
          x: step.x,
          y: step.y
        }).catch(() => void 0);
        await clickAt(step.x, step.y);
        await new Promise((r) => setTimeout(r, 450));
        if (!await hasResolutionMenuItem()) {
          await chrome.scripting.executeScript({
            target: { tabId },
            world: "MAIN",
            func: () => {
              const items = Array.from(document.querySelectorAll('mat-menu-item,[role="menuitem"]')).filter((x) => {
                const r = x.getBoundingClientRect();
                return r.width > 2 && r.height > 2 && !x.hasAttribute("disabled") && x.getAttribute("aria-disabled") !== "true";
              });
              const dl = items.find(
                (x) => (x.querySelector("mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined")?.textContent || "").trim() === "download" || /\b(download|tải xuống)\b|tải nội dung nghe nhìn xuống/i.test((x.textContent || "").normalize("NFC"))
              );
              if (!dl) return false;
              dl.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
              dl.click();
              return true;
            }
          }).catch(() => void 0);
          await new Promise((r) => setTimeout(r, 450));
        }
      }
      if (captureForStitch) {
        const label = upscaleResolution ?? "720p";
        const expectUpscale = upscaleResolution === "1080p" || upscaleResolution === "4K";
        const chosen = await chrome.scripting.executeScript({
          target: { tabId },
          world: "MAIN",
          args: [projectId, label, expectUpscale],
          func: (pid, targetLabel, upscale) => {
            if (!location.pathname.includes("/project/" + pid) || location.pathname.includes("/edit/")) return false;
            const escaped = targetLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const labelRe = new RegExp("\\b" + escaped + "\\b", "i");
            const matches = Array.from(document.querySelectorAll('mat-menu-item, [role="menuitem"]')).filter((x) => {
              const r = x.getBoundingClientRect();
              const txt = (x.innerText || x.textContent || "").trim();
              return r.width > 2 && r.height > 2 && labelRe.test(txt) && (upscale ? /Upscaled|Nâng cấp|Đã tăng độ phân giải/i.test(txt) : /Original size|Kích thước gốc/i.test(txt) || !/Upscaled|Nâng cấp|Đã tăng độ phân giải|GIF/i.test(txt)) && !x.hasAttribute("disabled") && x.getAttribute("aria-disabled") !== "true";
            });
            if (matches.length !== 1) return false;
            matches[0].click();
            return true;
          }
        }).catch(() => void 0);
        if (chosen?.[0]?.result !== true) {
          await closeOpenMenus();
          console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "resolution-missing" }));
          return void 0;
        }
        for (let k = 0; k < 280 && !gallerySignedUrl && !galleryCaptureFailed; k += 1) {
          await new Promise((r) => setTimeout(r, 160));
          gallerySignedUrl = await checkGalleryUiDownload() ?? gallerySignedUrl;
        }
        const stage = gallerySignedUrl ? "ok" : galleryCaptureFailed ? "capture-aborted" : "capture-timeout";
        console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage }));
        if (!gallerySignedUrl && !galleryCaptureFailed && (upscaleResolution === "1080p" || upscaleResolution === "4K")) {
          throw bridgeError("MEDIA_FAILED", "Flow gallery upscale timed out after action click; refusing duplicate upscale trigger.", false);
        }
        return gallerySignedUrl || void 0;
      }
      if (upscaleResolution && upscaleResolution !== "720p") {
        await closeOpenMenus();
        console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "resolution-unsupported-on-gallery" }));
        return void 0;
      }
      const resItemRes = await chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN",
        args: [projectId],
        func: (pid) => {
          if (!location.pathname.includes("/project/" + pid) || location.pathname.includes("/edit/")) return null;
          const items = Array.from(document.querySelectorAll('mat-menu-item,[role="menuitem"]')).filter((x) => {
            const r2 = x.getBoundingClientRect();
            return r2.width > 2 && r2.height > 2 && !x.hasAttribute("disabled") && x.getAttribute("aria-disabled") !== "true";
          });
          const matches = items.filter((x) => /\b720p\b/i.test(x.textContent || "") && !/gif/i.test(x.textContent || ""));
          if (matches.length !== 1) return null;
          const r = matches[0].getBoundingClientRect();
          return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
        }
      }).catch(() => void 0);
      const resItem = resItemRes?.[0]?.result ?? null;
      if (!resItem) {
        await closeOpenMenus();
        console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: "resolution-missing" }));
        return void 0;
      }
      await clickAt(resItem.x, resItem.y);
      await new Promise((r) => setTimeout(r, 250));
      if (await hasVisibleMenu()) {
        await chrome.scripting.executeScript({
          target: { tabId },
          world: "MAIN",
          args: [projectId],
          func: (pid) => {
            if (!location.pathname.includes("/project/" + pid) || location.pathname.includes("/edit/")) return false;
            const items = Array.from(document.querySelectorAll('mat-menu-item,[role="menuitem"]')).filter((x) => {
              const r = x.getBoundingClientRect();
              return r.width > 2 && r.height > 2 && !x.hasAttribute("disabled") && x.getAttribute("aria-disabled") !== "true";
            });
            const matches = items.filter((x) => /\b720p\b/i.test(x.textContent || "") && !/gif/i.test(x.textContent || ""));
            if (matches.length !== 1) return false;
            matches[0].click();
            return true;
          }
        }).catch(() => void 0);
      }
      for (let k = 0; k < 35 && !gallerySignedUrl && !galleryCaptureFailed; k += 1) {
        await new Promise((r) => setTimeout(r, 160));
        gallerySignedUrl = await checkGalleryUiDownload() ?? gallerySignedUrl;
      }
      console.info("[FlowGraph][GALLERY_RESOLVE]", JSON.stringify({ mediaId, captureForStitch, stage: gallerySignedUrl ? "ok" : galleryCaptureFailed ? "capture-aborted" : "capture-timeout" }));
      return gallerySignedUrl || void 0;
    } finally {
      chrome.debugger.onEvent.removeListener(onGalleryDebuggerEvent);
      chrome.debugger.onEvent.removeListener(onGalleryPausedCopy);
      if (captureForStitch && !downloadToDisk && chrome.downloads?.onCreated) {
        chrome.downloads.onCreated.removeListener(onGallerySuppressedDownload);
      }
      if (!downloadToDisk && !captureForStitch) {
        await debuggerSendCommand(target, "Fetch.disable").catch(() => {
        });
        await debuggerSendCommand(target, "Network.disable").catch(() => {
        });
      }
      if (galleryHookInstalled) {
        await cleanupStitchBlobCaptureHook(tabId, "__fgGalleryStitchCapture");
      }
    }
  }
  var flowVideoResolveQueue = new VideoResolveQueue();
  var deferredGalleryReturnTimer;
  function clearDeferredGalleryReturn() {
    if (deferredGalleryReturnTimer !== void 0) {
      clearTimeout(deferredGalleryReturnTimer);
      deferredGalleryReturnTimer = void 0;
    }
  }
  function scheduleDeferredGalleryReturn(tabId, projectUrl) {
    clearDeferredGalleryReturn();
    deferredGalleryReturnTimer = setTimeout(() => {
      deferredGalleryReturnTimer = void 0;
      if (flowVideoResolveQueue.pendingCount() > 0) return;
      void flowVideoResolveQueue.enqueue(async () => {
        const releaseUi = await generationUiMutex.acquire();
        try {
          const current = await chrome.tabs.get(tabId).catch(() => void 0);
          if (!current || !(current.url || "").includes("/edit/")) return;
          const pid = projectIdFromUrl(projectUrl);
          if (pid) {
            await ensureFlowProjectComposerReady(current, pid, 2e4).catch(() => void 0);
          } else {
            await chrome.tabs.update(tabId, { url: projectUrl }).catch(() => void 0);
          }
        } finally {
          releaseUi();
        }
      }, { priority: 2, deadlineMs: Date.now() + 2e4 }).catch(() => void 0);
    }, 15e3);
  }
  async function resolveVideoUrlViaDebugger(tabId, galleryUrl, mediaId, downloadToDisk = false, captureForStitch = false, upscaleResolution, options) {
    return flowVideoResolveQueue.enqueue(async () => {
      const releaseUi = await generationUiMutex.acquire();
      try {
        return await resolveVideoUrlViaDebuggerExclusive(
          tabId,
          galleryUrl,
          mediaId,
          downloadToDisk,
          captureForStitch,
          upscaleResolution,
          options?.keepOnEditor === true
        );
      } finally {
        releaseUi();
      }
    }, { priority: options?.priority ?? 0, deadlineMs: options?.deadlineMs });
  }
  async function resolveVideoUrlViaDebuggerExclusive(tabId, galleryUrl, mediaId, downloadToDisk = false, captureForStitch = false, upscaleResolution, keepOnEditor = false) {
    clearDeferredGalleryReturn();
    const target = { tabId };
    let attachedHere = false;
    let projectUrl = "";
    let resolvedCleanly = false;
    let editorHookInstalled = false;
    try {
      await chrome.debugger.attach(target, "1.3");
      attachedHere = true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!/already attached/i.test(msg)) {
        throw bridgeError("MEDIA_FAILED", `Could not attach debugger to resolve video: ${msg}`, false);
      }
    }
    try {
      await ensureInputReachable(target);
      const evalOnPage = async (expression) => {
        try {
          const res = await debuggerSendCommand(target, "Runtime.evaluate", {
            expression,
            returnByValue: true,
            awaitPromise: true
          });
          return res?.result?.value;
        } catch {
          return void 0;
        }
      };
      const clickAt = (x, y) => cdpClickAt(target, x, y);
      const exactProjectId = projectIdFromUrl(galleryUrl ?? "");
      if (!exactProjectId || !/^[0-9a-f-]{36}$/i.test(mediaId)) {
        throw bridgeError("PROJECT_MISMATCH", "Cannot resolve video from an unknown Flow project or media ID.", false);
      }
      projectUrl = flowProjectUrlForTab(galleryUrl ?? "", exactProjectId);
      const editUrl = `${projectUrl}/edit/${mediaId}`;
      const currentPath = await evalOnPage("location.pathname") ?? "";
      if (!currentPath.includes("/edit/")) {
        const galleryResolved = await tryResolveVideoOnGalleryViaDebugger({
          tabId,
          target,
          projectId: exactProjectId,
          mediaId,
          downloadToDisk,
          captureForStitch,
          upscaleResolution,
          evalOnPage,
          clickAt
        }).catch((err) => {
          if (err && typeof err === "object" && "retryable" in err && err.retryable === false) {
            throw err;
          }
          return void 0;
        });
        if (galleryResolved) {
          resolvedCleanly = true;
          return galleryResolved;
        }
      }
      const downloadBtnXY = async () => {
        const res = await chrome.scripting.executeScript({
          target: { tabId },
          world: "MAIN",
          args: [mediaId, captureForStitch],
          func: findEditorDownloadControl
        }).catch(() => void 0);
        return res?.[0]?.result ?? null;
      };
      const waitForButton = async (ms) => {
        const deadline = Date.now() + ms;
        for (; ; ) {
          const found = await downloadBtnXY();
          if (found) return found;
          if (Date.now() > deadline) return null;
          await new Promise((r) => setTimeout(r, 500));
        }
      };
      const here = await evalOnPage("location.href");
      if (editUrl && !(here || "").includes(`/edit/${mediaId}`)) {
        if (captureForStitch) {
          await chrome.tabs.update(tabId, { url: editUrl });
        } else {
          await debuggerSendCommand(target, "Page.navigate", { url: editUrl }).catch(() => {
          });
        }
        await waitForButton(2e4);
      }
      if (captureForStitch && !await waitForButton(2e4)) {
        throw bridgeError("UI_NOT_READY", "Exact media-editor Download media control was not ready.", false);
      }
      if (captureForStitch) {
        editorHookInstalled = await installStitchBlobCaptureHook(tabId, "__fgStitchCapture", "editor", mediaId);
        if (!editorHookInstalled) {
          throw bridgeError("MEDIA_FAILED", "Cannot install exact-video capture in the requested Flow editor.", false);
        }
      }
      let signedUrl = "";
      const downloadsBefore = downloadToDisk || captureForStitch ? new Set((await chrome.downloads.search({ limit: 50, orderBy: ["-startTime"] })).map((item) => item.id)) : /* @__PURE__ */ new Set();
      const checkExactUiDownload = async () => {
        if (!downloadToDisk && !captureForStitch) return void 0;
        if (captureForStitch) {
          const result = await chrome.scripting.executeScript({
            target: { tabId },
            world: "MAIN",
            args: [mediaId],
            func: async (id) => {
              const state = window.__fgStitchCapture;
              if (!state || state.id !== id || !location.pathname.endsWith("/edit/" + id)) {
                return { error: "Exact editor identity changed during video capture" };
              }
              if (!state.blobs.length) {
                if (state.pending.length) await Promise.race([
                  Promise.allSettled(state.pending),
                  new Promise((resolve) => setTimeout(resolve, 250))
                ]);
                if (!state.blobs.length) return { pending: true };
              }
              const valid = [];
              for (const blob2 of state.blobs) {
                if (blob2.size < 1e3 || blob2.size > 128 * 1024 * 1024) continue;
                const header = new Uint8Array(await blob2.slice(0, 12).arrayBuffer());
                if (header.length < 12 || header[4] !== 102 || header[5] !== 116 || header[6] !== 121 || header[7] !== 112) continue;
                valid.push({ blob: blob2, buffer: new Uint8Array(await blob2.arrayBuffer()) });
              }
              const unique = [];
              for (const candidate of valid) {
                if (!unique.some((existing) => existing.buffer.byteLength === candidate.buffer.byteLength && existing.buffer.every((b, i) => b === candidate.buffer[i]))) {
                  unique.push(candidate);
                }
              }
              if (!unique.length) return { pending: true };
              if (unique.length !== 1) return { error: "Ambiguous MP4 Blob count in exact editor" };
              const { blob, buffer } = unique[0];
              const chunks = [];
              for (let start = 0; start < buffer.length; start += 32768) {
                chunks.push(String.fromCharCode(...buffer.subarray(start, start + 32768)));
              }
              return { base64: btoa(chunks.join("")), bytes: blob.size };
            }
          });
          const captured = result?.[0]?.result;
          if (captured?.error) throw bridgeError("MEDIA_FAILED", captured.error, false);
          if (captured?.pending) return void 0;
          if (!captured?.base64 || !captured.bytes) return void 0;
          return "data:video/mp4;base64," + captured.base64;
        }
        const fresh = (await chrome.downloads.search({ limit: 50, orderBy: ["-startTime"] })).filter((item2) => !downloadsBefore.has(item2.id) && (item2.url || "").startsWith("blob:https://flow.google.com/") && item2.mime === "video/mp4");
        if (fresh.length > 1) {
          throw bridgeError("MEDIA_FAILED", "Several Flow downloads appeared during exact video recovery; refusing ambiguous attribution.", false);
        }
        const item = fresh[0];
        if (item?.state === "interrupted") throw bridgeError("MEDIA_FAILED", "Exact Flow video download was interrupted.", false);
        return item?.state === "complete" ? "download-id:" + item.id : void 0;
      };
      const isSignedVideo = (url) => /\/video\/[0-9a-f-]{20,}\?/i.test(url) && !/\.gif/i.test(url);
      const onDebuggerEvent = (source, method, params) => {
        if (captureForStitch || signedUrl || source.tabId !== tabId || method !== "Network.requestWillBeSent") return;
        const url = params?.request?.url ?? "";
        if (isSignedVideo(url)) signedUrl = url;
      };
      chrome.debugger.onEvent.addListener(onDebuggerEvent);
      const pausedCopy = (source, method, params) => {
        if (captureForStitch || source.tabId !== tabId || method !== "Fetch.requestPaused") return;
        const p = params;
        const requestId = p?.requestId;
        if (!requestId) return;
        const url = p?.request?.url ?? "";
        if (isSignedVideo(url)) signedUrl = url;
        void chrome.debugger.sendCommand(target, "Fetch.failRequest", { requestId, errorReason: "Aborted" }).catch(() => void 0);
      };
      chrome.debugger.onEvent.addListener(pausedCopy);
      const onEditorSuppressedDownload = (item) => {
        if (!captureForStitch || downloadToDisk) return;
        if ((item.url || "").startsWith("blob:https://flow.google.com/") && !downloadsBefore.has(item.id)) {
          void chrome.downloads.cancel(item.id).catch(() => void 0);
          void chrome.downloads.erase({ id: item.id }).catch(() => void 0);
        }
      };
      if (captureForStitch && !downloadToDisk && chrome.downloads?.onCreated) {
        chrome.downloads.onCreated.addListener(onEditorSuppressedDownload);
      }
      const captureTrace = [];
      try {
        if (!downloadToDisk && !captureForStitch) {
          await debuggerSendCommand(target, "Network.enable").catch(() => {
          });
          await chrome.debugger.sendCommand(target, "Fetch.enable", {
            patterns: [{ urlPattern: "https://flow-content.google/video/*", requestStage: "Request" }]
          }).catch(() => {
          });
        }
        const openMenuAndPick = async () => {
          const exactPath = await evalOnPage("location.pathname");
          if (!exactPath?.endsWith("/edit/" + mediaId)) {
            captureTrace.push("wrong-editor-route");
            return false;
          }
          const btn = await downloadBtnXY();
          if (!btn) {
            captureTrace.push("download-button-missing");
            return false;
          }
          captureTrace.push("header-btn:" + btn.mode);
          await clickAt(btn.x, btn.y);
          await new Promise((r) => setTimeout(r, 900));
          if (captureForStitch) {
            const opened = await evalOnPage("Array.from(document.querySelectorAll('[role=menuitem]')).some(x=>{const r=x.getBoundingClientRect();return r.width>2&&r.height>2})");
            if (!opened) {
              const fallback = await chrome.scripting.executeScript({
                target: { tabId },
                world: "MAIN",
                args: [mediaId],
                func: clickEditorDownloadControl
              }).catch(() => void 0);
              captureTrace.push("open-dom:" + String(fallback?.[0]?.result ?? "null"));
              await new Promise((r) => setTimeout(r, 600));
            }
            const label = upscaleResolution ?? "720p";
            const expectUpscale = upscaleResolution === "1080p" || upscaleResolution === "4K";
            const probeResolution = async () => {
              const res = await chrome.scripting.executeScript({
                target: { tabId },
                world: "MAIN",
                args: [mediaId, label, expectUpscale],
                func: findEditorResolutionMenuItem
              }).catch(() => void 0);
              return res?.[0]?.result ?? null;
            };
            const probeSubmenu = async () => {
              const res = await chrome.scripting.executeScript({
                target: { tabId },
                world: "MAIN",
                args: [mediaId],
                func: findEditorDownloadSubmenuItem
              }).catch(() => void 0);
              return res?.[0]?.result ?? null;
            };
            let item = await probeResolution();
            if (!item) {
              let submenu = null;
              for (let tries = 0; tries < 6 && !item && !submenu; tries += 1) {
                submenu = await probeSubmenu();
                if (submenu) break;
                item = await probeResolution();
                if (item) break;
                await new Promise((resolve) => setTimeout(resolve, 250));
              }
              if (!item && submenu) {
                captureTrace.push("submenu-hover");
                await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
                  type: "mouseMoved",
                  x: submenu.x,
                  y: submenu.y
                }).catch(() => void 0);
                for (let tries = 0; tries < 6 && !item; tries += 1) {
                  await new Promise((resolve) => setTimeout(resolve, 250));
                  item = await probeResolution();
                }
                if (!item) {
                  const subClicked = await chrome.scripting.executeScript({
                    target: { tabId },
                    world: "MAIN",
                    args: [mediaId],
                    func: clickEditorDownloadSubmenuItem
                  }).catch(() => void 0);
                  captureTrace.push("submenu-click:" + String(subClicked?.[0]?.result === true));
                }
              }
            }
            for (let tries = 0; tries < 10 && !item; tries += 1) {
              item = await probeResolution();
              if (item) break;
              await new Promise((resolve) => setTimeout(resolve, 250));
            }
            if (item && "disabled" in item && item.disabled) {
              throw bridgeError("USER_ACTION_REQUIRED", "Flow video upscale resolution is unavailable for this account.", false);
            }
            if (!item || !("x" in item)) {
              captureTrace.push(label + "-download-option-missing");
              return false;
            }
            const chosen = await chrome.scripting.executeScript({
              target: { tabId },
              world: "MAIN",
              args: [mediaId, label, expectUpscale],
              func: clickEditorResolutionMenuItem
            }).catch(() => void 0);
            if (chosen?.[0]?.result !== true) {
              captureTrace.push("exact-menu-selection-failed");
              return false;
            }
            captureTrace.push(label + "-download-dom-clicked");
            await new Promise((resolve) => setTimeout(resolve, 1200));
            captureTrace.push("post-action:awaiting-blob");
            return true;
          }
          for (let stage = 0; stage < 3; stage += 1) {
            const item = await evalOnPage(
              `(()=>{const its=[...document.querySelectorAll('mat-menu-item,[role="menuitem"]')].filter(x=>{const r=x.getBoundingClientRect();return r.width>2&&r.height>2&&!x.disabled&&x.getAttribute('aria-disabled')!=='true'});const original=its.find(x=>/\\b720p\\b/i.test(x.textContent||'')&&!/gif/i.test(x.textContent||''));const pick=original||its.find(x=>(x.querySelector('mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined')?.textContent||'').trim()==='download'||/\\b(download|t\u1EA3i xu\u1ED1ng)\\b|t\u1EA3i n\u1ED9i dung nghe nh\xECn xu\u1ED1ng/i.test((x.textContent||'').normalize('NFC')));if(!pick)return null;const r=pick.getBoundingClientRect();return{x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),original:!!original}})()`
            );
            if (!item) return false;
            await clickAt(item.x, item.y);
            if (item.original) return true;
            await new Promise((r) => setTimeout(r, 400));
          }
          return false;
        };
        const maxAttempts = captureForStitch ? 1 : 3;
        for (let attempt = 0; attempt < maxAttempts && !signedUrl; attempt += 1) {
          const accepted = await openMenuAndPick();
          if (!accepted && captureForStitch) break;
          const maxPolls = captureForStitch ? 550 : 35;
          for (let k = 0; k < maxPolls && !signedUrl; k += 1) {
            await new Promise((r) => setTimeout(r, 160));
            signedUrl = await checkExactUiDownload() ?? signedUrl;
          }
          if (!signedUrl && editUrl && !captureForStitch) {
            await debuggerSendCommand(target, "Page.navigate", { url: editUrl }).catch(() => {
            });
            await waitForButton(15e3);
          }
        }
      } finally {
        chrome.debugger.onEvent.removeListener(onDebuggerEvent);
        chrome.debugger.onEvent.removeListener(pausedCopy);
        if (captureForStitch && !downloadToDisk && chrome.downloads?.onCreated) {
          chrome.downloads.onCreated.removeListener(onEditorSuppressedDownload);
        }
        await debuggerSendCommand(target, "Fetch.disable").catch(() => {
        });
        await debuggerSendCommand(target, "Network.disable").catch(() => {
        });
      }
      if (signedUrl) {
        resolvedCleanly = true;
        return signedUrl;
      }
      const recentDownloads = captureForStitch ? (await chrome.downloads.search({ limit: 6, orderBy: ["-startTime"] })).map((item) => ({
        fresh: !downloadsBefore.has(item.id),
        state: item.state,
        flowBlob: (item.url || "").startsWith("blob:https://flow.google.com/")
      })) : [];
      throw bridgeError("MEDIA_FAILED", captureForStitch ? "Exact clip capture did not get an accessible Flow blob: " + JSON.stringify(recentDownloads) + " menu:" + captureTrace.join("|") : downloadToDisk ? "Flow did not complete the exact 720p video download." : "Could not resolve a signed video URL for this media on the Flow page.", false);
    } finally {
      if (editorHookInstalled) {
        await cleanupStitchBlobCaptureHook(tabId, "__fgStitchCapture");
      }
      if (attachedHere) {
        try {
          await chrome.debugger.detach(target);
        } catch {
        }
      }
      if (projectUrl) {
        if (keepOnEditor && resolvedCleanly) {
          scheduleDeferredGalleryReturn(tabId, projectUrl);
        } else {
          try {
            const current = await chrome.tabs.get(tabId);
            const projectId = projectIdFromUrl(projectUrl);
            if (projectId) {
              await ensureFlowProjectComposerReady(current, projectId, 2e4);
            } else if ((current.url || "").includes("/edit/")) {
              await chrome.tabs.update(tabId, { url: projectUrl });
            }
          } catch {
          }
        }
      }
    }
  }
  async function resolveRedirectSafe(mediaId, mediaType, expectedProjectId) {
    try {
      return await resolveMediaUrl(mediaId, mediaType, expectedProjectId);
    } catch {
      return "";
    }
  }
  configureMediaDownloadDeps({
    findFlowTab,
    resolveVideoUrlViaDebugger,
    resolveMediaUrl,
    flowBatch
  });
  var activeGenerationRequestIds = /* @__PURE__ */ new Set();
  function hasActiveGenerationFlights() {
    return generationAdmissionGate.isBusy() || activeGenerationRequestIds.size > 0;
  }
  configureAccountAndProjectDeps({
    findFlowTab,
    ensureSession,
    bearerHeaders,
    clearSession: () => flowSession.clearSession(),
    setActiveProjectId: (id) => {
      flowSession.activeProjectId = id;
    },
    flowLibraryTabIds,
    fxApiGet,
    fxApiPost,
    bridgeError,
    providerError,
    dismissFlowOnboardingPopup,
    hasActiveGenerations: () => hasActiveGenerationFlights()
  });
  async function ensureT2VComposerClean(tab, projectId, phase) {
    if (tab.id === void 0 || projectIdFromUrl(tab.url ?? "") !== projectId)
      throw bridgeError("PROJECT_MISMATCH", "T2V cleanup project mismatch", false);
    const reply = await timeoutable(chrome.tabs.sendMessage(tab.id, {
      type: "FLOWGRAPH_INTERNAL_CLEAN_T2V_COMPOSER",
      projectId,
      phase
    }), 2e4);
    if (!reply?.ok) throw bridgeError(reply?.code ?? "PREFLIGHT_FAILED", reply?.message ?? "T2V cleanup failed", false);
    if (reply.pickerOpen !== false) throw bridgeError("PREFLIGHT_FAILED", "T2V picker still open", false);
    if (phase !== "pickerOnly" && [reply.frameCount, reply.chipCount, reply.referenceCount, reply.unknownCount].some((value) => value !== 0)) throw bridgeError("PREFLIGHT_FAILED", "Lingering media in T2V Composer", false);
  }
  async function syncAndVerifyBeforeGenerate(tab, payload, explicitRequestId, options) {
    const requestId = explicitRequestId ?? payload.requestId;
    if (requestId) throwIfGenerationAborted(requestId);
    if (tab.id === void 0) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
    const tabProjectId = projectIdFromUrl(tab.url ?? "");
    if (!tabProjectId || tabProjectId !== payload.projectId) {
      throw bridgeError(
        "PROJECT_MISMATCH",
        `Flow tab project ${tabProjectId ?? "none"} does not match generation project ${payload.projectId}.`,
        false
      );
    }
    if (payload.kind === "t2v" && (payload.startImage?.mediaId || payload.endImage?.mediaId || payload.videoInput?.mediaId || payload.imageRefs?.length))
      throw bridgeError("INVALID_INPUT", "Pure T2V cannot contain media references", false);
    const modeWrite = {
      field: "mode",
      type: "FLOWGRAPH_SYNC_SET_MODE",
      value: isVideoKind(payload.kind) ? "VIDEO" : "IMAGE"
    };
    const settingWrites = [];
    if (payload.modelLabel) settingWrites.push({ field: "model", type: "FLOWGRAPH_SYNC_SET_MODEL", value: payload.modelLabel });
    const editorInheritsScalars = Boolean(payload.videoInput?.mediaId);
    const aspectRatio = editorInheritsScalars ? void 0 : payload.aspectRatio?.match(/\b\d{1,2}:\d{1,2}\b/)?.[0];
    if (aspectRatio) settingWrites.push({ field: "aspectRatio", type: "FLOWGRAPH_SYNC_SET_ASPECT_RATIO", value: aspectRatio });
    if (payload.durationSeconds !== void 0 && Number.isFinite(payload.durationSeconds)) {
      settingWrites.push({ field: "durationSeconds", type: "FLOWGRAPH_SYNC_SET_DURATION", value: payload.durationSeconds });
    }
    if (payload.batchCount !== void 0 && Number.isFinite(payload.batchCount) && payload.batchCount >= 1) {
      settingWrites.push({ field: "batchCount", type: "FLOWGRAPH_SYNC_SET_BATCH", value: String(Math.min(4, Math.floor(payload.batchCount))) });
    }
    const targetResolution = editorInheritsScalars ? void 0 : payload.targetResolution;
    if (targetResolution && isVideoKind(payload.kind)) {
      settingWrites.push({ field: "targetResolution", type: "FLOWGRAPH_SYNC_SET_RESOLUTION", value: targetResolution });
    }
    if (payload.seed !== void 0 && Number.isInteger(payload.seed)) {
      settingWrites.push({ field: "seed", type: "FLOWGRAPH_SYNC_SET_SEED", value: payload.seed });
    }
    const extendForward = isExtendForwardPayload(payload);
    if (extendForward) {
      for (let index = settingWrites.length - 1; index >= 0; index -= 1) {
        if (!extendModeAllowsWrite(settingWrites[index].field)) settingWrites.splice(index, 1);
      }
    }
    const promptWrite = payload.prompt === void 0 ? void 0 : { field: "prompt", type: "FLOWGRAPH_SYNC_SET_PROMPT", value: expectedSubmittedPrompt(payload.prompt) };
    const limitations = [];
    const scalarVerified = {};
    const scalarFixedByModel = {};
    const requestedScalars = extendForward ? {} : {
      aspectRatio,
      durationSeconds: payload.durationSeconds !== void 0 && Number.isFinite(payload.durationSeconds) ? payload.durationSeconds : void 0,
      batchCount: payload.batchCount !== void 0 && Number.isFinite(payload.batchCount) && payload.batchCount >= 1 ? Math.min(4, Math.floor(payload.batchCount)) : void 0,
      targetResolution: targetResolution && isVideoKind(payload.kind) ? targetResolution : void 0,
      seed: payload.seed !== void 0 && Number.isInteger(payload.seed) ? payload.seed : void 0
    };
    const applyWrites = async (writes) => {
      for (const write of writes) {
        if (requestId) throwIfGenerationAborted(requestId);
        const syncId = `preflight-${write.field}-${crypto.randomUUID()}`;
        const startedAt = Date.now();
        if (write.type === "FLOWGRAPH_SYNC_SET_MODEL") {
          await bindRealtimeModelCached(tab, String(write.value ?? ""), { kind: payload.kind });
          console.info(`[FlowGraph Sync] ${write.field} PREFLIGHT SUCCESS ${Date.now() - startedAt}ms`, {
            syncId,
            projectId: payload.projectId
          });
          continue;
        }
        let reply;
        if (write.type === "FLOWGRAPH_SYNC_SET_DURATION") {
          try {
            await bindRealtimeDuration(tab, write.value);
            reply = { ok: true };
          } catch (err) {
            const norm = normalizeError(err);
            reply = { ok: false, code: norm.code, message: norm.message };
          }
        } else if (write.type === "FLOWGRAPH_SYNC_SET_ASPECT_RATIO" && isFlowDebuggerSessionOwned(tab.id)) {
          try {
            await bindRealtimeAspectRatio(tab, write.value);
            reply = { ok: true };
          } catch (err) {
            const norm = normalizeError(err);
            reply = { ok: false, code: norm.code, message: norm.message };
          }
        } else if (write.type === "FLOWGRAPH_SYNC_SET_BATCH" && isFlowDebuggerSessionOwned(tab.id)) {
          try {
            await bindRealtimeBatch(tab, write.value);
            reply = { ok: true };
          } catch (err) {
            const norm = normalizeError(err);
            reply = { ok: false, code: norm.code, message: norm.message };
          }
        } else {
          reply = await timeoutable(
            chrome.tabs.sendMessage(tab.id, {
              type: write.type,
              requestId: `sw:${syncId}`,
              payload: {
                syncId,
                source: "FLOWGRAPH",
                projectId: payload.projectId,
                value: write.value,
                sequence: startedAt,
                originEventId: syncId
              }
            }),
            SYNC_WRITE_TIMEOUT_MS
          ).catch(() => void 0);
        }
        if (reply?.ok) {
          if (isCostScalarField(write.field)) scalarVerified[write.field] = true;
          console.info(`[FlowGraph Sync] ${write.field} PREFLIGHT SUCCESS ${Date.now() - startedAt}ms`, {
            syncId,
            projectId: payload.projectId
          });
          continue;
        }
        if (shouldToleratePreflightFailure(write, reply)) {
          if (isCostScalarField(write.field) && reply?.code === "NO_UI_COUNTERPART") {
            scalarFixedByModel[write.field] = true;
          }
          limitations.push(write.field);
          console.info(`[FlowGraph Sync] ${write.field} PREFLIGHT tolerated fallback ${Date.now() - startedAt}ms`, {
            syncId,
            projectId: payload.projectId,
            reply
          });
          continue;
        }
        throw bridgeError(
          preflightFailureCode(write, reply),
          reply?.message ?? `Google Flow did not verify ${write.field} before Generate.`,
          false
        );
      }
    };
    if (requestId) throwIfGenerationAborted(requestId);
    await bindRealtimeMode(tab, modeWrite.value);
    const pureT2i = payload.kind === "t2i" && !(payload.imageRefs && payload.imageRefs.length > 0);
    if (payload.kind === "t2v" || pureT2i) {
      if (requestId) throwIfGenerationAborted(requestId);
      let alreadyClean = false;
      try {
        await ensureT2VComposerClean(tab, payload.projectId, "verify");
        alreadyClean = true;
      } catch {
        alreadyClean = false;
      }
      if (!alreadyClean) {
        if (requestId) throwIfGenerationAborted(requestId);
        await ensureT2VComposerClean(tab, payload.projectId, "pickerOnly");
        if (requestId) throwIfGenerationAborted(requestId);
        await clearRealtimeFrameBindings(tab, ["startImage", "endImage"]);
        if (requestId) throwIfGenerationAborted(requestId);
        await ensureT2VComposerClean(tab, payload.projectId, "all");
      }
    } else if (payload.kind === "i2v") {
      if (requestId) throwIfGenerationAborted(requestId);
      await clearRealtimeFrameBindings(tab, ["endImage"]);
    }
    if (payload.startImage?.mediaId) {
      const startedAt = Date.now();
      try {
        for (let attempt = 1; ; attempt += 1) {
          if (requestId) throwIfGenerationAborted(requestId);
          try {
            await bindRealtimeStartImage(tab, payload.startImage.mediaId);
            break;
          } catch (bindErr) {
            if (requestId) throwIfGenerationAborted(requestId);
            if (attempt >= START_FRAME_BIND_ATTEMPTS) throw bindErr;
            console.info("[FlowGraph Sync] startImage bind retry", { attempt, error: String(bindErr?.message ?? bindErr) });
          }
        }
        console.info(`[FlowGraph Sync] startImage PREFLIGHT SUCCESS ${Date.now() - startedAt}ms`, {
          projectId: payload.projectId
        });
      } catch (err) {
        if (requestId) throwIfGenerationAborted(requestId);
        if (shouldFailClosedOnMediaBindFailure(payload.kind, "startImage")) throw err;
        console.warn("[FlowGraph Sync] startImage preflight warning, proceeding with generation:", err);
      }
    }
    if (payload.endImage?.mediaId) {
      if (requestId) throwIfGenerationAborted(requestId);
      const startedAt = Date.now();
      await bindRealtimeEndImage(tab, payload.endImage.mediaId);
      console.info(`[FlowGraph Sync] endImage PREFLIGHT SUCCESS ${Date.now() - startedAt}ms`, {
        projectId: payload.projectId
      });
    }
    if (payload.kind !== "imageUpscale" && payload.imageRefs && payload.imageRefs.length > 0) {
      if (requestId) throwIfGenerationAborted(requestId);
      const startedAt = Date.now();
      await bindRealtimeReferenceMedia(tab, payload.imageRefs.map((r) => ({ mediaId: r.mediaId })));
      if (requestId) throwIfGenerationAborted(requestId);
      await bindRealtimeMode(tab, modeWrite.value);
      console.info(`[FlowGraph Sync] referenceMedia PREFLIGHT SUCCESS ${Date.now() - startedAt}ms`, {
        projectId: payload.projectId,
        count: payload.imageRefs.length
      });
    }
    if (payload.videoInput?.mediaId) {
      if (requestId) throwIfGenerationAborted(requestId);
      const startedAt = Date.now();
      await bindRealtimeVideoInput(tab, payload.videoInput.mediaId, payload.mode);
      console.info(`[FlowGraph Sync] videoInput PREFLIGHT SUCCESS ${Date.now() - startedAt}ms`, {
        projectId: payload.projectId,
        mediaId: payload.videoInput.mediaId
      });
    }
    if (requestId) throwIfGenerationAborted(requestId);
    await applyWrites(settingWrites);
    if (payload.kind === "t2v" || pureT2i) {
      if (requestId) throwIfGenerationAborted(requestId);
      let alreadyClean = false;
      try {
        await ensureT2VComposerClean(tab, payload.projectId, "verify");
        alreadyClean = true;
      } catch {
        alreadyClean = false;
      }
      if (!alreadyClean) {
        if (requestId) throwIfGenerationAborted(requestId);
        await ensureT2VComposerClean(tab, payload.projectId, "pickerOnly");
        if (requestId) throwIfGenerationAborted(requestId);
        await clearRealtimeFrameBindings(tab, ["startImage", "endImage"]);
        if (requestId) throwIfGenerationAborted(requestId);
        await ensureT2VComposerClean(tab, payload.projectId, "all");
      }
    }
    const deferPromptToCdp = options?.deferPromptToCdp ?? isFlowDebuggerSessionOwned(tab.id);
    if (promptWrite && !deferPromptToCdp) {
      if (requestId) throwIfGenerationAborted(requestId);
      await applyWrites([promptWrite]);
    }
    const assertScalarReadyToSubmit = async () => {
      if (requestId) throwIfGenerationAborted(requestId);
      await applyWrites(
        settingWrites.filter((write) => write.type !== "FLOWGRAPH_SYNC_SET_MODEL").filter((write) => !(isCostScalarField(write.field) && scalarFixedByModel[write.field]))
      );
      if (!canSubmitGenerateWithScalarSettings({
        requested: requestedScalars,
        verified: scalarVerified,
        fixedByModel: scalarFixedByModel
      })) {
        throw bridgeError(
          "INVALID_INPUT",
          "Requested generation settings were not verified on the Flow composer. Generation aborted.",
          false
        );
      }
    };
    return { limitations, assertScalarReadyToSubmit };
  }
  async function generateImageUpscaleViaFlowUi(tab, payload, requestId) {
    const { imageMenuAction: imageMenuAction2, selectImageUpscaleFromEditor: selectImageUpscaleFromEditor2, verifyUpscaleRaster: verifyUpscaleRaster2, decodeImageFile: decodeImageFile2, sameEditorUrl: sameEditorUrl2 } = await Promise.resolve().then(() => (init_flowImageUpscaleUi(), flowImageUpscaleUi_exports));
    const tabId = tab.id;
    if (tabId === void 0) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
    const mediaId = payload.imageRefs?.[0]?.mediaId || payload.mediaId;
    if (!mediaId) throw bridgeError("INVALID_INPUT", "imageUpscale requires an image mediaId", false);
    const configured = payload.targetResolution;
    if (!["2K", "4K", "UPSAMPLE_IMAGE_RESOLUTION_2K", "UPSAMPLE_IMAGE_RESOLUTION_4K"].includes(configured || "")) {
      throw bridgeError("INVALID_INPUT", "An exact supported image upscale resolution is required.", false);
    }
    const targetResolution = configured === "UPSAMPLE_IMAGE_RESOLUTION_4K" || configured === "4K" ? "4K" : "2K";
    const projectUrl = flowProjectUrlForTab(tab.url ?? "", payload.projectId);
    const editorUrl = `${projectUrl}/edit/${mediaId}`;
    const target = { tabId };
    let attachedHere = false;
    let imageHookInstalled = false;
    try {
      try {
        await chrome.debugger.attach(target, "1.3");
        attachedHere = true;
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        if (!/already attached/i.test(msg)) throw bridgeError("UI_NOT_READY", `Could not attach debugger for image upscale: ${msg}`, true);
      }
      await ensureInputReachable(target);
      const evaluate = async (expression) => {
        const res = await debuggerSendCommand(target, "Runtime.evaluate", {
          expression,
          returnByValue: true,
          awaitPromise: true
        });
        if (res?.exceptionDetails) {
          throw bridgeError(
            "UI_NOT_READY",
            "Flow editor script failed: " + (res.exceptionDetails.exception?.description || res.exceptionDetails.text || "unknown runtime error").slice(0, 320),
            false
          );
        }
        return res?.result?.value;
      };
      const waitFor = async (fn, predicate, ms) => {
        const deadline = Date.now() + ms;
        for (; ; ) {
          throwIfGenerationAborted(requestId);
          const value = await fn();
          throwIfGenerationAborted(requestId);
          if (predicate(value)) return value;
          if (Date.now() > deadline) return value;
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
      };
      const escape = async () => {
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => {
        });
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => {
        });
      };
      throwIfGenerationAborted(requestId);
      const projectPathname = new URL(projectUrl).pathname.replace(/\/$/, "");
      let activeEditorUrl = editorUrl;
      const isActiveEditorWithMedia = (urlStr) => sameEditorUrl2(urlStr, activeEditorUrl) || (() => {
        try {
          const u = new URL(urlStr);
          return u.origin === new URL(projectUrl).origin && u.pathname.startsWith(projectPathname + "/edit/");
        } catch {
          return false;
        }
      })();
      const here = await evaluate("location.href") || "";
      const hasHeaderInHere = await evaluate(`Boolean(document.querySelector('flow-editor-header') && document.querySelector('[data-media-id=${JSON.stringify(mediaId)}]'))`).catch(() => false);
      if (!isActiveEditorWithMedia(here) || !hasHeaderInHere) {
        if (!here.startsWith(projectUrl) || here.includes("/edit/")) {
          throwIfGenerationAborted(requestId);
          await debuggerSendCommand(target, "Page.navigate", { url: projectUrl });
          await waitFor(() => evaluate(`Boolean(location.href.startsWith(${JSON.stringify(projectUrl)}) && !location.pathname.includes('/edit/'))`), Boolean, 15e3);
        }
        const tileCenter = await waitFor(
          () => evaluate(`(()=>{const el=document.querySelector('[data-media-id=${JSON.stringify(mediaId)}]');if(!el)return null;const tile=el.closest('flow-image-tile,flow-tile-container,[role="button"]')||el;tile.scrollIntoView({block:'center',inline:'center'});const r=el.getBoundingClientRect();return r.width>8&&r.height>8?{x:r.left+r.width/2,y:r.top+r.height/2}:null})()`),
          (v) => Boolean(v),
          12e3
        );
        if (tileCenter) {
          await cdpClickAt(target, tileCenter.x, tileCenter.y, 60);
          const openedEditor = await waitFor(
            () => evaluate(`(()=>{const p=location.pathname;if(!p.startsWith(${JSON.stringify(projectPathname + "/edit/")}))return null;return document.querySelector('flow-editor-header')?location.href:null})()`),
            (v) => Boolean(v),
            15e3
          );
          if (openedEditor) activeEditorUrl = openedEditor;
        } else {
          throwIfGenerationAborted(requestId);
          await debuggerSendCommand(target, "Page.navigate", { url: editorUrl });
        }
      } else {
        activeEditorUrl = here;
      }
      const editorReady = await waitFor(() => evaluate("location.href"), (url) => isActiveEditorWithMedia(url || ""), 2e4);
      if (!isActiveEditorWithMedia(editorReady || "")) throw bridgeError("PROJECT_MISMATCH", "Exact image editor was not available.", false);
      if (editorReady) activeEditorUrl = editorReady;
      const assertEditor = async () => {
        throwIfGenerationAborted(requestId);
        const current = await evaluate("location.href") || "";
        if (sameEditorUrl2(current, activeEditorUrl)) return;
        if (current === projectUrl) {
          throwIfGenerationAborted(requestId);
          await debuggerSendCommand(target, "Page.navigate", { url: activeEditorUrl });
          const recovered = await waitFor(() => evaluate("location.href"), (url) => sameEditorUrl2(url || "", activeEditorUrl), 2e4);
          if (sameEditorUrl2(recovered || "", activeEditorUrl)) return;
        }
        throw bridgeError("PROJECT_MISMATCH", "Image editor changed during upscale.", false);
      };
      const sourceUrl = await waitFor(
        () => evaluate(`(()=>{const id=${JSON.stringify(mediaId)};const image=[...document.querySelectorAll('img[src*="/image/"]')].find((img)=>{try{return new URL(img.currentSrc||img.src).pathname==='/image/'+id}catch{return false}});if(image?.currentSrc||image?.src)return image.currentSrc||image.src;const attr=document.querySelector('[data-media-id="'+id+'"]');const attrImg=(attr?.tagName==='IMG'?attr:attr?.querySelector('img'));if(attrImg?.currentSrc||attrImg?.src)return attrImg.currentSrc||attrImg.src;return ''})()`),
        (url) => Boolean(url),
        2e4
      ) || await resolveRedirectSafe(mediaId, "IMAGE");
      if (!sourceUrl) throw bridgeError("MEDIA_FAILED", "Source image bytes could not be resolved.", false);
      let sourceBlob;
      const directRes = await fetch(sourceUrl).catch(() => null);
      if (directRes?.ok) {
        sourceBlob = await directRes.blob();
      } else {
        const pageBytes = await chrome.scripting.executeScript({
          target: { tabId },
          world: "MAIN",
          args: [sourceUrl],
          func: async (u) => {
            const resp = await fetch(u, { credentials: "include" });
            if (!resp.ok) return { ok: false, status: resp.status };
            const blob2 = await resp.blob();
            const buf = new Uint8Array(await blob2.arrayBuffer());
            const chunks = [];
            for (let i = 0; i < buf.length; i += 32768) chunks.push(String.fromCharCode(...buf.subarray(i, i + 32768)));
            return { ok: true, mimeType: blob2.type || "image/png", base64: btoa(chunks.join("")) };
          }
        });
        const fetched = pageBytes?.[0]?.result;
        if (!fetched?.ok || !fetched.base64) throw bridgeError("MEDIA_FAILED", "Source image bytes could not be read.", false);
        sourceBlob = await (await fetch(`data:${fetched.mimeType};base64,${fetched.base64}`)).blob();
      }
      const sourceRaster = await decodeImageFile2(sourceBlob);
      const _action = async (name) => {
        await assertEditor();
        throwIfGenerationAborted(requestId);
        return evaluate(`(${imageMenuAction2.toString()})(${JSON.stringify(name)})`);
      };
      if (!await installImageUpscaleCaptureHook(tabId, mediaId, projectPathname)) {
        throw bridgeError("MEDIA_FAILED", "Cannot capture upscale output from exact image editor.", false);
      }
      imageHookInstalled = true;
      await assertEditor();
      const hasOpenOverlay = await evaluate(`Boolean([...document.querySelectorAll(".cdk-overlay-pane")].some(p => p.getBoundingClientRect().width > 0))`).catch(() => false);
      if (hasOpenOverlay) {
        await escape();
        await waitFor(
          () => evaluate(`!([...document.querySelectorAll(".cdk-overlay-pane")].some(p => p.getBoundingClientRect().width > 0))`),
          Boolean,
          1500
        );
      }
      await waitFor(
        () => evaluate(`Boolean([...document.querySelectorAll('flow-editor-header button')].some((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !b.disabled; }))`),
        Boolean,
        5e3
      );
      const editorPath = new URL(activeEditorUrl).pathname;
      if (!editorPath.startsWith(`${projectPathname}/edit/`)) {
        throw bridgeError("PROJECT_MISMATCH", "Exact image editor route was not active.", false);
      }
      const selected = await evaluate(
        `(${selectImageUpscaleFromEditor2.toString()})("${targetResolution}", ${JSON.stringify(editorPath)}, 16000)`
      );
      if (selected?.status !== "clicked") {
        const failure = selected?.status || "unknown";
        if (failure === "disabled") {
          throw bridgeError("USER_ACTION_REQUIRED", `Google Flow has disabled ${targetResolution} Upscaled in this editor.`, false);
        }
        throw bridgeError(
          "UI_NOT_READY",
          `Google Flow ${targetResolution} upscale menu was not ready (state: ${failure}); no download action was submitted.`,
          false
        );
      }
      const readExactBlob = () => chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN",
        args: [mediaId, new URL(projectUrl).pathname],
        func: async (id, projectPath2) => {
          const state = window.__fgImageUpscaleCapture;
          const sameProject = location.pathname === projectPath2 || location.pathname.startsWith(projectPath2 + "/edit/");
          if (!state || state.id !== id || !sameProject) {
            return {
              error: "Flow image capture lost its source-scoped hook or left the original project.",
              detail: { hookPresent: Boolean(state), idMatches: state?.id === id, sameProject }
            };
          }
          if (!state.blobs.length) return { pending: true };
          if (state.blobs.length !== 1) return { error: "Ambiguous upscale image Blob count." };
          const blob2 = state.blobs[0];
          try {
            const bitmap = await createImageBitmap(blob2);
            try {
              const canvas = new OffscreenCanvas(16, 16);
              const ctx = canvas.getContext("2d");
              if (!ctx) return { error: "Upscale raster decoder unavailable." };
              ctx.drawImage(bitmap, 0, 0, 16, 16);
              const pixels = Array.from(ctx.getImageData(0, 0, 16, 16).data).filter((_, i) => i % 4 !== 3);
              const bytes = new Uint8Array(await blob2.arrayBuffer());
              const chunks = [];
              for (let pos = 0; pos < bytes.length; pos += 32768) {
                chunks.push(String.fromCharCode(...bytes.subarray(pos, pos + 32768)));
              }
              return { raster: {
                width: bitmap.width,
                height: bitmap.height,
                pixels,
                base64: btoa(chunks.join("")),
                mimeType: blob2.type
              } };
            } finally {
              bitmap.close();
            }
          } catch {
            return { error: "Upscale image Blob could not be decoded." };
          }
        }
      });
      let raster;
      const downloadDeadline = Date.now() + 9e4;
      while (Date.now() <= downloadDeadline) {
        throwIfGenerationAborted(requestId);
        const captured = (await readExactBlob())?.[0]?.result;
        if (captured?.error) {
          console.warn("[FlowGraph] Image upscale capture context", captured.detail || {});
          throw bridgeError("MEDIA_FAILED", captured.error, false);
        }
        if (captured?.raster) {
          raster = captured.raster;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
      if (!raster) throw bridgeError("MEDIA_FAILED", "Exact Flow image upscale Blob was not produced.", false);
      verifyUpscaleRaster2(sourceRaster, raster, targetResolution);
      const afterDownloadUrl = await evaluate("location.href");
      const afterPath = (() => {
        try {
          return new URL(afterDownloadUrl || "").pathname;
        } catch {
          return "";
        }
      })();
      const projectPath = new URL(projectUrl).pathname;
      if (new URL(afterDownloadUrl || projectUrl).origin !== new URL(projectUrl).origin || !(afterPath === projectPath || afterPath.startsWith(projectPath + "/edit/"))) {
        throw bridgeError("PROJECT_MISMATCH", "Flow left the original project during upscale.", false);
      }
      throwIfGenerationAborted(requestId);
      const projectOrigin = new URL(projectUrl).origin;
      const normalizedProjectPath = projectPath.replace(/\/+$/, "");
      const isAtProjectRoot = (url) => {
        try {
          const parsed = new URL(url || "");
          return parsed.origin === projectOrigin && parsed.pathname.replace(/\/+$/, "") === normalizedProjectPath;
        } catch {
          return false;
        }
      };
      if (!isAtProjectRoot(afterDownloadUrl)) {
        const clickedBack = await evaluate(`(()=>{
        const btns=[...document.querySelectorAll('flow-editor-header button')].filter((b)=>{
          const r=b.getBoundingClientRect();
          return r.width>0&&r.height>0&&!b.disabled&&b.getAttribute('aria-disabled')!=='true';
        });
        const back=btns.filter((b)=>{
          const ic=(b.querySelector('mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined')?.textContent||'').trim();
          const aria=(b.getAttribute('aria-label')||'').toLowerCase();
          return ic==='arrow_back'||/back|quay l\u1EA1i/i.test(aria);
        });
        if(back.length!==1)return false;
        back[0].click();
        return true;
      })()`).catch(() => false);
        const spaReturned = clickedBack ? await waitFor(() => evaluate("location.href"), (url) => isAtProjectRoot(url), 4e3) : void 0;
        if (!isAtProjectRoot(spaReturned)) {
          await debuggerSendCommand(target, "Page.setWebLifecycleState", { state: "active" }).catch(() => void 0);
          await debuggerSendCommand(target, "Page.navigate", { url: projectUrl });
        }
      }
      const composerReady = await waitFor(() => evaluate("location.href"), (url) => isAtProjectRoot(url), 2e4);
      if (!isAtProjectRoot(composerReady)) throw bridgeError("PROJECT_MISMATCH", "Original project did not recover.", false);
      await debuggerSendCommand(target, "Page.setWebLifecycleState", { state: "active" }).catch(() => void 0);
      await waitFor(
        () => evaluate(`Boolean(!document.querySelector('flow-loading-page') && document.querySelector('button.add-menu-trigger, button[aria-label*="add media" i], button[aria-label*="tr\xECnh \u0111\u01A1n th\xEAm n\u1ED9i dung nghe nh\xECn" i], [data-slate-editor="true"][contenteditable="true"]'))`),
        Boolean,
        25e3
      );
      const fileName = "upscale-" + mediaId + "-" + targetResolution + "." + (raster.mimeType === "image/png" ? "png" : raster.mimeType === "image/webp" ? "webp" : "jpg");
      throwIfGenerationAborted(requestId);
      const blob = await (await fetch("data:" + raster.mimeType + ";base64," + raster.base64)).blob();
      if (!blob.size || blob.size > 45e6) {
        throw bridgeError("MEDIA_FAILED", "Upscaled IMAGE exceeds the safe artifact size.", false);
      }
      const artifactId = await saveImageArtifact(payload.projectId, blob);
      throwIfGenerationAborted(requestId);
      return completeGenerate(requestId, {
        mediaId: artifactId,
        type: "IMAGE",
        projectId: payload.projectId,
        fileName,
        mimeType: raster.mimeType,
        completedViaUi: true
      }, payload.projectId);
    } finally {
      if (imageHookInstalled) {
        await cleanupImageUpscaleCaptureHook(tabId);
      }
      if (attachedHere) {
        await chrome.debugger.detach(target).catch(() => {
        });
      }
    }
  }
  var generationUiMutex = new FlowUiMutex();
  var generationAdmissionGate = new GenerationAdmissionGate();
  var generationAdmissionMutex = {
    acquire: (check) => generationAdmissionGate.acquireExclusive(check)
  };
  var dispatchT2iBatch = createT2iBatchDispatch(generationAdmissionMutex, {
    // 2026-11-05: x2–x4 runs through the Flow UI composer. The direct ogiZ0b batch
    // RPC returned [5] on every recorded attempt; there is no fallback to it.
    submit: (payload, requestId) => generateT2iCollectionViaFlowUi(payload, requestId),
    cancel: (projectId, mediaId) => handleCancel({ projectId, mediaId }),
    providerProjectVerified: async (projectId, mediaIds) => {
      const tab = await findFlowTab(projectId);
      if (!tab?.id || projectIdFromUrl(tab.url ?? "") !== projectId || tab.discarded) return false;
      return verifyT2iProviderMembership(projectId, mediaIds, async (rpcId, fReq) => {
        const response = await timeoutable(runFlowBatchPageRpc({ tabId: tab.id, rpcId, fReq }), REQUEST_TIMEOUT_MS);
        return response.text;
      });
    }
  });
  async function pingFlowTabAlive(tabId) {
    const probes = [
      chrome.scripting.executeScript({ target: { tabId }, func: () => true }).then((results) => results?.[0]?.result === true).catch(() => false),
      new Promise((resolve) => {
        try {
          chrome.tabs.sendMessage(tabId, { type: "FLOWGRAPH_PING_FLOW" }, (resp) => {
            if (chrome.runtime?.lastError) {
              resolve(false);
              return;
            }
            resolve(Boolean(resp && typeof resp === "object"));
          });
        } catch {
          resolve(false);
        }
      })
    ];
    return new Promise((resolve) => {
      let remaining = probes.length;
      let settled = false;
      for (const probe of probes) {
        void probe.then((ok) => {
          if (settled) return;
          if (ok) {
            settled = true;
            resolve(true);
            return;
          }
          remaining -= 1;
          if (remaining === 0) {
            settled = true;
            resolve(false);
          }
        });
      }
    });
  }
  function wakeSuspectFlowTab(tabId) {
    void Promise.resolve(chrome.tabs.update?.(tabId, { autoDiscardable: false })).catch(() => void 0);
    void debuggerSendCommand({ tabId }, "Page.setWebLifecycleState", { state: "active" }).catch(() => void 0);
  }
  async function handleGenerate(payload, requestId) {
    if (payload.kind === "t2i" && payload.batchCount !== void 0 && payload.batchCount !== 1) {
      throw bridgeError(
        "INVALID_INPUT",
        "BATCH_OUTPUT_NOT_SUPPORTED: Text-to-Image x2\u2013x4 is blocked until its multi-image output contract is verified.",
        false
      );
    }
    await flowGeneratePacer.ensureReady();
    const checkAdmission = flowGeneratePacer.admissionCheck();
    const check = () => {
      throwIfGenerationAborted(requestId);
      checkAdmission();
    };
    const lease = new FlowUiLease(generationUiMutex, check);
    const releaseGeneration = await generationAdmissionGate.acquireExclusive(check);
    let releaseOnWorkSettlement = false;
    let deferLeaseYieldToWork = false;
    let watch;
    try {
      await lease.acquire();
      check();
      const watchedTab = await findFlowTab(payload.projectId).catch(() => void 0);
      const work = handleGenerateWithLease(payload, requestId, lease);
      releaseOnWorkSettlement = true;
      deferLeaseYieldToWork = true;
      void work.finally(() => {
        lease.yield();
        releaseGeneration();
      }).catch(() => void 0);
      if (watchedTab?.id === void 0) return await work;
      const watchedTabId = watchedTab.id;
      watch = watchFlowTab(watchedTabId, {
        getTab: (id) => chrome.tabs.get(id).catch(() => void 0),
        ping: (id) => pingFlowTabAlive(id),
        onSuspect: (id) => wakeSuspectFlowTab(id),
        addRemovedListener: (fn) => chrome.tabs.onRemoved.addListener(fn),
        removeRemovedListener: (fn) => chrome.tabs.onRemoved.removeListener(fn)
      });
      void work.finally(() => clearGenerationTabLost(requestId)).catch(() => void 0);
      return await Promise.race([
        work,
        watch.lost.catch((error) => {
          markGenerationTabLost(requestId, error);
          console.warn("[FlowGraph] Flow tab lost during generation:", error.message);
          throw error;
        })
      ]);
    } finally {
      watch?.stop();
      if (!deferLeaseYieldToWork) lease.yield();
      if (!releaseOnWorkSettlement) releaseGeneration();
    }
  }
  async function generateT2iCollectionViaFlowUi(payload, requestId) {
    const count = Number(payload.batchCount);
    const run = { count, stage: "preflight", matchedCount: 0, orphanIds: [] };
    const record = (outcome, error) => {
      const snapshot = run.network?.snapshot();
      const normalized = error === void 0 ? void 0 : normalizeError(error);
      recordT2iBatchDiagnostic({
        capability: "t2i",
        batchCount: count,
        outcome,
        at: (/* @__PURE__ */ new Date()).toISOString(),
        transport: "FLOW_UI",
        uiStage: outcome === "SUCCEEDED" ? "returned" : run.stage,
        rpcCount: snapshot?.rpcCount ?? 0,
        matchedCount: run.matchedCount,
        code: normalized?.code ?? null,
        reason: run.reason ?? normalized?.reason ?? null,
        rpcErrorCodes: snapshot?.rpcErrorCodes ?? [],
        requestShapes: snapshot?.requestShapes ?? [],
        returnedMediaIds: outcome === "SUCCEEDED" ? (run.refs ?? []).map((ref) => ref.mediaId) : run.orphanIds,
        variants: []
      });
    };
    await flowGeneratePacer.ensureReady();
    const checkAdmission = flowGeneratePacer.admissionCheck();
    const check = () => {
      throwIfGenerationAborted(requestId);
      checkAdmission();
    };
    const lease = new FlowUiLease(generationUiMutex, check);
    let watch;
    try {
      if (!Number.isInteger(count) || count < 2 || count > 4) {
        throw bridgeError("INVALID_INPUT", "Flow UI image batch requires x2\u2013x4.", false);
      }
      if (!collectionPromptUsable(payload.prompt ?? "")) {
        throw bridgeError("INVALID_INPUT", "Image batch needs a prompt of at least 8 characters so its own Flow requests can be identified.", false);
      }
      await lease.acquire();
      check();
      const watchedTab = await findFlowTab(payload.projectId).catch(() => void 0);
      const work = handleGenerateWithLease({ ...payload, transportPreference: "FLOW_UI" }, requestId, lease, run);
      if (watchedTab?.id === void 0) {
        await work;
      } else {
        watch = watchFlowTab(watchedTab.id, {
          getTab: (id) => chrome.tabs.get(id).catch(() => void 0),
          ping: (id) => pingFlowTabAlive(id),
          onSuspect: (id) => wakeSuspectFlowTab(id),
          addRemovedListener: (fn) => chrome.tabs.onRemoved.addListener(fn),
          removeRemovedListener: (fn) => chrome.tabs.onRemoved.removeListener(fn)
        });
        void work.finally(() => clearGenerationTabLost(requestId)).catch(() => void 0);
        await Promise.race([
          work,
          watch.lost.catch((error) => {
            markGenerationTabLost(requestId, error);
            throw error;
          })
        ]);
      }
      const refs = run.refs;
      if (!refs || refs.length !== count) {
        throw bridgeError("BATCH_PROTOCOL_ERROR", "Flow UI image batch did not return a complete ordered collection.", false);
      }
      record("SUCCEEDED");
      return refs;
    } catch (error) {
      record("FAILED", error);
      throw Object.assign(error instanceof Error ? error : new Error(String(error)), { retryable: false });
    } finally {
      watch?.stop();
      lease.yield();
    }
  }
  async function handleGenerateWithLease(payload, requestId, lease, collection) {
    throwIfGenerationAborted(requestId);
    await flowGeneratePacer.waitTurn(() => throwIfGenerationAborted(requestId));
    try {
      const result = await executeGenerateWithLease(payload, requestId, lease, collection);
      rememberProjectMediaBaseline(payload.projectId, [result, ...collection?.refs ?? []]);
      await flowGeneratePacer.recordComplete();
      return result;
    } catch (error) {
      if (cachedProjectMediaBaseline?.projectId === payload.projectId) {
        cachedProjectMediaBaseline = null;
      }
      await flowGeneratePacer.observeError(error);
      throw error;
    }
  }
  async function executeGenerateWithLease(payload, requestId, lease, collection) {
    throwIfGenerationAborted(requestId);
    let tab = await findFlowTab(payload.projectId);
    if (!tab || tab.id === void 0) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
    let tabId = tab.id;
    const expectedProjectId = projectIdFromUrl(tab.url ?? "");
    if (!expectedProjectId || expectedProjectId !== payload.projectId) {
      throw bridgeError(
        "PROJECT_MISMATCH",
        `Active Google Flow tab project (${expectedProjectId || "none"}) does not match request projectId (${payload.projectId}).`,
        false
      );
    }
    if (payload.kind === "imageUpscale") {
      await ensureFlowContentScript(tabId);
      return generateImageUpscaleViaFlowUi(tab, payload, requestId);
    }
    const isDirectApiPath = payload.kind === "videoUpscale" || payload.kind === "upscale";
    if (isDirectApiPath) {
      return generateApi(payload, requestId);
    }
    if ((tab.url ?? "").includes("/edit/") || (tab.url ?? "").includes("/scene/")) {
      tab = await ensureFlowProjectComposerReady(tab, payload.projectId);
      if (tab.id === void 0) throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
      tabId = tab.id;
    }
    await ensureFlowContentScript(tabId);
    const capabilityRoute = resolveFlowCapabilityRoute(payload);
    if (payload.kind === "t2i" && !collection && capabilityRoute.primary === "BATCH_RPC" && batchRouteAllowed()) {
      try {
        return await flowBatch.generateT2iViaBatch(payload, requestId);
      } catch (error) {
        const batchError = toFlowBatchBridgeError(error);
        const code = String(batchError.code ?? "BATCH_RPC_UNAVAILABLE");
        if (capabilityRoute.fallback !== "FLOW_UI" || !mayFallbackFromBatch(code, batchError.reason)) {
          throw batchError;
        }
        noteBatchRouteUnavailable();
        console.info(
          `[FlowGraph] Batch T2I unavailable (${code}); falling back to verified Flow UI transport.`
        );
      }
    }
    if (payload.kind === "t2v" && capabilityRoute.primary === "BATCH_RPC" && batchRouteAllowed()) {
      try {
        return await flowBatch.generateT2vViaBatch(payload, requestId);
      } catch (error) {
        const batchError = toFlowBatchBridgeError(error);
        recordBatchDiagnostic("t2v", batchError);
        const code = String(batchError.code ?? "BATCH_RPC_UNAVAILABLE");
        if (capabilityRoute.fallback !== "FLOW_UI" || !mayFallbackFromBatch(code, batchError.reason)) {
          throw batchError;
        }
        noteBatchRouteUnavailable();
        console.info(
          `[FlowGraph] Batch Omni T2V unavailable (${code}); falling back to verified Flow UI transport.`
        );
      }
    }
    if (payload.kind === "i2v" && capabilityRoute.primary === "BATCH_RPC" && batchRouteAllowed()) {
      try {
        return await flowBatch.generateI2vViaBatch(payload, requestId);
      } catch (error) {
        const batchError = toFlowBatchBridgeError(error);
        recordBatchDiagnostic("i2v", batchError);
        const code = String(batchError.code ?? "BATCH_RPC_UNAVAILABLE");
        if (capabilityRoute.fallback !== "FLOW_UI" || !mayFallbackFromBatch(code, batchError.reason)) {
          throw batchError;
        }
        noteBatchRouteUnavailable();
        console.info(
          `[FlowGraph] Batch Omni I2V unavailable (${code}); falling back to verified Flow UI transport.`
        );
      }
    }
    if (payload.kind === "interpolation" && capabilityRoute.primary === "BATCH_RPC" && batchRouteAllowed()) {
      try {
        return await flowBatch.generateInterpolationViaBatch(payload, requestId);
      } catch (error) {
        const batchError = toFlowBatchBridgeError(error);
        recordBatchDiagnostic("interpolation", batchError);
        const code = String(batchError.code ?? "BATCH_RPC_UNAVAILABLE");
        if (capabilityRoute.fallback !== "FLOW_UI" || !mayFallbackFromBatch(code, batchError.reason)) {
          throw batchError;
        }
        noteBatchRouteUnavailable();
        console.info(
          `[FlowGraph] Batch Omni First+Last unavailable (${code}); falling back to verified Flow UI transport.`
        );
      }
    }
    if (payload.kind === "reference" && capabilityRoute.primary === "BATCH_RPC" && batchRouteAllowed()) {
      try {
        return await flowBatch.generateReferenceVideoViaBatch(payload, requestId);
      } catch (error) {
        const batchError = toFlowBatchBridgeError(error);
        recordBatchDiagnostic("reference", batchError);
        const code = String(batchError.code ?? "BATCH_RPC_UNAVAILABLE");
        if (capabilityRoute.fallback !== "FLOW_UI" || !mayFallbackFromBatch(code, batchError.reason)) {
          throw batchError;
        }
        noteBatchRouteUnavailable();
        console.info(
          `[FlowGraph] Batch Omni Reference Video unavailable (${code}); falling back to verified Flow UI transport.`
        );
      }
    }
    const composerTab = await ensureFlowProjectComposerReady(tab, payload.projectId);
    await ensureFlowContentScript(tabId);
    const prompt = (payload.prompt ?? (payload.kind === "videoUpscale" || payload.kind === "upscale" ? "High quality detailed upscale" : "")).trim();
    if (!prompt) {
      throw bridgeError(
        "INVALID_INPUT",
        `Refusing to generate: the ${payload.kind ?? "unknown"} node produced an empty prompt. Connect a Prompt node (or set a prompt on the node) instead of letting the UI fall back to a placeholder.`,
        false
      );
    }
    if (payload.kind === "extend") {
      const needle = prompt.replace(/\s+/g, " ").trim().slice(0, 48).toLowerCase();
      const sceneClipId = await chrome.scripting.executeScript({
        target: { tabId },
        world: "MAIN",
        args: [needle],
        func: (expected) => {
          if (!location.pathname.includes("/scene/") || !expected) return null;
          if (!(document.body.innerText || "").toLowerCase().includes(expected)) return null;
          const ids = [];
          for (const entry of performance.getEntriesByType("resource")) {
            const match = String(entry.name).match(/\/video\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
            if (match) ids.push(match[1].toLowerCase());
          }
          const fresh = [...new Set(ids)];
          return fresh.length ? fresh[fresh.length - 1] : null;
        }
      }).then((results) => results?.[0]?.result ?? null).catch(() => null);
      if (sceneClipId) {
        return completeGenerate(requestId, {
          mediaId: sceneClipId,
          type: "VIDEO",
          projectId: payload.projectId,
          completedViaUi: true
        }, payload.projectId);
      }
    }
    const galleryUrl = (composerTab.url ?? tab.url ?? "").replace(/\/(?:edit|scene)\/[0-9a-zA-Z_-]+.*$/, "");
    const target = { tabId };
    let attached = false;
    let debuggerOwned = false;
    let attachFailure = "";
    try {
      const session = await acquireFlowDebuggerSession(target);
      debuggerOwned = session.owned;
      attached = true;
      if (!session.reused) {
        await ensureInputReachable(target);
      }
    } catch (error) {
      attachFailure = normalizeError(error).message;
      if (debuggerOwned) {
        await releaseFlowDebuggerSession(target, true);
        debuggerOwned = false;
      }
      attached = false;
    }
    if (attached) {
      try {
        if (requestId) payload = { ...payload, requestId };
        const { assertScalarReadyToSubmit } = await syncAndVerifyBeforeGenerate(composerTab, { ...payload, prompt });
        throwIfGenerationAborted(requestId);
        const evalOnPage = async (expression) => {
          try {
            const res = await debuggerSendCommand(target, "Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
            return res?.result?.value;
          } catch {
            return void 0;
          }
        };
        const clickAt = (x, y) => cdpClickAt(target, x, y, randomClickHoldMs(), requestId);
        const setComposerMode = async (kind) => {
          const wantVideo = isVideoKind(kind);
          const currentStatus = await evalOnPage(`(() => {
        const btn = document.querySelector('button.settings-trigger-button');
        const text = btn ? (btn.innerText || '').replace(/\\s+/g, ' ').trim().toLowerCase() : '';
        const isVideo = text.includes('video') || text.includes('veo') || text.includes('omni');
        return { isVideo, text };
      })()`);
          if (canSubmitGenerateWithComposerMode({ kind, liveChipText: currentStatus?.text })) {
            return currentStatus?.text ?? "";
          }
          const triggerCoords = await evalOnPage(`(() => {
        const btn = document.querySelector('button.settings-trigger-button');
        if (!btn) return { ok: false };
        const rect = btn.getBoundingClientRect();
        return { ok: true, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      })()`);
          if (triggerCoords?.ok && triggerCoords.x !== void 0 && triggerCoords.y !== void 0) {
            await clickAt(triggerCoords.x, triggerCoords.y);
            await waitWhileNotAborted(400, requestId);
          }
          const tabCoords = await evalOnPage(`(() => {
        const pane = document.querySelector('.cdk-overlay-pane');
        const buttons = pane ? Array.from(pane.querySelectorAll('button, [role="tab"], [role="radio"], .mat-button-toggle-button')) : [];
        const wantedTab = buttons.find((b) => {
          const text = (b.innerText || '').toLowerCase();
          return ${wantVideo} ? (text.includes('video') || text.includes('videocam')) : (text.includes('h\xECnh \u1EA3nh') || text.includes('image'));
        });
        if (!wantedTab) {
          return { ok: false, tabs: buttons.map(b => (b.innerText || '').trim().slice(0, 30)) };
        }
        const rect = wantedTab.getBoundingClientRect();
        return { ok: true, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      })()`);
          if (tabCoords?.ok && tabCoords.x !== void 0 && tabCoords.y !== void 0) {
            clearModelProof();
            await clickAt(tabCoords.x, tabCoords.y);
            await waitWhileNotAborted(400, requestId);
          }
          for (let esc = 0; esc < 5; esc += 1) {
            const openCount = await evalOnPage(`[...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"]')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; }).length`) ?? 0;
            if (!openCount) break;
            await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
              type: "keyDown",
              key: "Escape",
              code: "Escape",
              windowsVirtualKeyCode: 27
            }).catch(() => void 0);
            await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
              type: "keyUp",
              key: "Escape",
              code: "Escape",
              windowsVirtualKeyCode: 27
            }).catch(() => void 0);
            await waitWhileNotAborted(140, requestId);
          }
          await waitWhileNotAborted(160, requestId);
          const after = await evalOnPage(`(() => {
        const btn = document.querySelector('button.settings-trigger-button');
        const text = btn ? (btn.innerText || '').replace(/\\s+/g, ' ').trim().toLowerCase() : '';
        const isVideo = text.includes('video') || text.includes('veo') || text.includes('omni');
        return { isVideo, text };
        })()`);
          if (!canSubmitGenerateWithComposerMode({ kind, liveChipText: after?.text })) {
            throw bridgeError(
              "INVALID_INPUT",
              `Composer mode does not match ${wantVideo ? "video" : "image"} (chip: ${after?.text || "none"}). Generation aborted.`,
              false
            );
          }
          return after?.text ?? "";
        };
        const readMediaIds = () => evalOnPage(`
      (() => {
        const ids = new Set();
        const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
        const take = (value) => {
          const text = String(value || '');
          if (UUID.test(text)) ids.add(text.match(UUID)[0]);
        };
        // New Angular Flow UI (flow.google.com): media elements expose the raw
        // UUID via data-media-id, and image/video src points at a /asb/ proxy
        // that does NOT contain the id. Read the attribute directly so polling
        // detects freshly generated media instead of timing out.
        document.querySelectorAll('[data-media-id]').forEach((el) => take(el.getAttribute('data-media-id')));
        // Image tiles sometimes nest the id only on child img / aria hooks.
        document.querySelectorAll('flow-image-tile, flow-tile-container, [role="listitem"]').forEach((tile) => {
          take(tile.getAttribute('data-media-id'));
          tile.querySelectorAll('[data-media-id], img, a').forEach((el) => {
            take(el.getAttribute('data-media-id'));
            take(el.getAttribute('aria-label'));
            take(el.getAttribute('href'));
          });
        });
        // Legacy labs.google/fx UI + new Angular Flow CDN URLs:
        document.querySelectorAll('img, video, a').forEach((el) => {
          const src = el.currentSrc || el.src || el.href || '';
          const m = src.match(/getMediaUrlRedirect\\?name=([0-9a-f-]{36})/i)
            || src.match(/\\/media\\/([0-9a-f-]{36})/i)
            || src.match(/flow-content\\.google\\/image\\/([0-9a-f-]{36})/i)
            || src.match(/\\/image\\/([0-9a-f-]{36})/i);
          if (m && m[1]) ids.add(m[1]);
        });
        return Array.from(ids);
      })()
    `);
        const POSTER_TOKEN_JS = `
      ((el) => {
        const s = el.currentSrc || el.src || '';
        if (!s) return '';
        try {
          const u = new URL(s, location.href);
          const asb = u.pathname.match(/\\/asb\\/([A-Za-z0-9_-]+)/);
          if (asb) return 'asb:' + asb[1];
          return 'p:' + u.host + u.pathname;
        } catch { return 'r:' + s.split('?')[0].slice(-80); }
      })`;
        const readVideoPosterTokens = () => evalOnPage(`
      (() => {
        const key = ${POSTER_TOKEN_JS};
        return Array.from(document.querySelectorAll('flow-video-tile')).map((t) => {
          const img = t.querySelector('img');
          return img ? key(img) : '';
        });
      })()
    `);
        const openVideoTileAndGetId = async (pick, keepEditorIf) => {
          const pos = await evalOnPage(`((sel) => {
        const key = ${POSTER_TOKEN_JS};
        const tiles = Array.from(document.querySelectorAll('flow-video-tile'));
        let t = null;
        if (sel.token !== undefined) {
          t = tiles.find((x) => { const i = x.querySelector('img'); return i && key(i) === sel.token; }) || null;
        } else if (sel.index !== undefined) {
          t = tiles[sel.index] || null;
        }
        if (!t) return null;
        const tileImg = t.querySelector('img');
        const tileSrc = tileImg?.currentSrc || tileImg?.getAttribute('src') || '';
        const tileText = (t.innerText || '').trim();
        if (!tileSrc || /\\b\\d{1,3}%/.test(tileText)) return null;
        t.scrollIntoView?.({ block: 'center', inline: 'center' });
        const b = t.getBoundingClientRect();
        if (b.width < 10 || b.height < 10) return null;
        return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) };
      })(${JSON.stringify(pick)})`);
          if (!pos) return void 0;
          const startHref = await evalOnPage(`location.href`) ?? "";
          const startEditId = startHref.match(/\/edit\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i)?.[1];
          throwIfGenerationAborted(requestId);
          await clickAt(pos.x, pos.y);
          for (let k = 0; k < 15; k += 1) {
            throwIfGenerationAborted(requestId);
            await waitWhileNotAborted(400, requestId);
            const href = await evalOnPage(`location.href`);
            const m = href && href.match(/\/edit\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
            if (!m || !m[1] || m[1] === startEditId) continue;
            const editorPrompt = await evalOnPage(`(async () => {
          const norm = (s) => (s || '').replace(/\\s+/g, ' ').trim();
          const PLACEHOLDER = ${JSON.stringify(EDITOR_PLACEHOLDER_PREFIXES)};
          const isPlaceholder = (t) => PLACEHOLDER.some((p) => t.toLowerCase().startsWith(p));
          const read = () => {
            for (const s of ['flow-expandable-prompt', '.prompt-text', '.expandable-prompt-container']) {
              for (const el of document.querySelectorAll(s)) {
                const t = norm(el.textContent);
                if (t.length > 3 && !isPlaceholder(t)) return t;
              }
            }
            return '';
          };
          // The editor hydrates asynchronously after navigation; give it a beat.
          for (let k = 0; k < 10; k += 1) {
            const t = read();
            if (t) return t.slice(0, 2000);
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          return '';
        })()`) ?? "";
            if (!keepEditorIf?.(editorPrompt)) {
              await debuggerSendCommand(target, "Page.navigate", { url: galleryUrl }).catch(() => {
              });
              await waitWhileNotAborted(3e3, requestId);
            }
            return { mediaId: m[1], editorPrompt };
          }
          if (!startEditId) {
            await debuggerSendCommand(target, "Page.navigate", { url: galleryUrl }).catch(() => {
            });
            await waitWhileNotAborted(3e3, requestId);
          }
          return void 0;
        };
        try {
          const beforeIds = await readMediaIds() ?? [];
          const beforeVidTokens = await readVideoPosterTokens() ?? [];
          const fetchProjectMediaSnapshot = async (rpcTimeoutMs = 8e3) => {
            try {
              const response = await timeoutable(runFlowBatchPageRpc({
                tabId,
                rpcId: FLOW_BATCH_RPC.PROJECT_MEDIA,
                fReq: buildFlowProjectMediaRequest(payload.projectId),
                maxText: 12e6
              }), rpcTimeoutMs);
              const rpcPayload = firstFlowBatchPayload(response.text, FLOW_BATCH_RPC.PROJECT_MEDIA);
              const entries = extractProviderProjectMediaIndex(rpcPayload, payload.projectId);
              cachedProjectMediaBaseline = { projectId: payload.projectId, at: Date.now(), entries };
              return {
                rawPayload: rpcPayload,
                entries
              };
            } catch {
              return { rawPayload: void 0, entries: [] };
            }
          };
          const fetchProjectMediaIndex = async (rpcTimeoutMs = 8e3) => (await fetchProjectMediaSnapshot(rpcTimeoutMs)).entries;
          const isVideoMediaReadyViaAs29s = async (candidateMediaId) => {
            try {
              const response = await timeoutable(runFlowBatchPageRpc({
                tabId,
                rpcId: FLOW_BATCH_RPC.MEDIA,
                fReq: buildFlowMediaRequest(candidateMediaId),
                maxText: 5e5
              }), 5e3);
              const mediaPayload = firstFlowBatchPayload(response.text, FLOW_BATCH_RPC.MEDIA);
              return Boolean(readFlowMediaUrls(mediaPayload, candidateMediaId).video);
            } catch {
              return false;
            }
          };
          const readReadyImageMediaUrlViaAs29s = async (candidateMediaId, secondaryAssetId) => {
            const idsToCheck = [candidateMediaId];
            if (secondaryAssetId && secondaryAssetId.toLowerCase() !== candidateMediaId.toLowerCase()) {
              idsToCheck.push(secondaryAssetId);
            }
            for (const id of idsToCheck) {
              try {
                const response = await timeoutable(runFlowBatchPageRpc({
                  tabId,
                  rpcId: FLOW_BATCH_RPC.MEDIA,
                  fReq: buildFlowMediaRequest(id),
                  maxText: 5e5
                }), 5e3);
                const mediaPayload = firstFlowBatchPayload(response.text, FLOW_BATCH_RPC.MEDIA);
                const url = readFlowMediaUrls(mediaPayload, id).image;
                if (isReadyFlowImageUrl(url)) return url;
              } catch {
              }
            }
            return void 0;
          };
          const inspectDomImageTileState = async (candidateMediaId) => {
            await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
            const state = await evalOnPage(`((id) => {
          const targetLower = String(id || '').toLowerCase();
          const attrMatches = (node) => {
            if (!node || typeof node.getAttribute !== 'function') return false;
            for (const key of ['data-media-id', 'data-asset-id', 'data-id']) {
              if (String(node.getAttribute(key) || '').toLowerCase() === targetLower) return true;
            }
            return false;
          };
          const toAbs = (raw) => {
            const trimmed = String(raw || '').trim();
            if (!trimmed) return '';
            try { return new URL(trimmed, location.href).href; } catch { return ''; }
          };
          let host = Array.from(document.querySelectorAll('[data-media-id], [data-asset-id], [data-id]'))
            .find((el) => attrMatches(el) && !el.closest('flow-prompt-box, [role="dialog"], .cdk-overlay-pane')) || null;
          let img = host
            ? (host.tagName === 'IMG' ? host : host.querySelector('img'))
            : null;
          if (!img) {
            img = Array.from(document.querySelectorAll('img')).find((candidate) => {
              if (candidate.closest('flow-prompt-box, [role="dialog"], .cdk-overlay-pane')) return false;
              const src = String(candidate.currentSrc || candidate.src || candidate.getAttribute('src') || '');
              return src.toLowerCase().includes('/image/' + targetLower);
            }) || null;
            if (img && !host) host = img;
          }
          if (!host) return { mounted: false, generating: false, loaded: false };
          const tile = host.closest('flow-image-tile, flow-tile-container, [role="listitem"]') || host;
          const tileText = (tile.innerText || '').replace(/\\s+/g, ' ').trim();
          const hasVisibleSpinner = Array.from(tile.querySelectorAll(
            'mat-progress-spinner, mat-spinner, mat-progress-bar, [role="progressbar"], .loading-spinner, .generating-indicator',
          )).some((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 2 && r.height > 2;
          });
          const src = img ? toAbs(img.currentSrc || img.src || img.getAttribute('src')) : '';
          const loaded = Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0 && src);
          const generating = hasVisibleSpinner || (!loaded && /\\b\\d{1,3}%/.test(tileText));
          return { mounted: true, generating, loaded, src: src || undefined };
        })(${JSON.stringify(candidateMediaId)})`).catch(() => void 0);
            return state ?? { mounted: false, generating: false, loaded: false };
          };
          const confirmImageReady = async (candidateMediaId, entry) => {
            const dom = await inspectDomImageTileState(candidateMediaId);
            if (dom.mounted && (dom.generating || !dom.loaded && !isReadyFlowImageUrl(dom.src))) {
              return evaluateFlowImageReadiness({ dom, rpcPreviewUrl: entry?.previewUrl });
            }
            const as29sImageUrl = await readReadyImageMediaUrlViaAs29s(candidateMediaId, entry?.assetId);
            return evaluateFlowImageReadiness({
              dom,
              rpcPreviewUrl: entry?.previewUrl,
              as29sImageUrl
            });
          };
          const needsFreshMediaFingerprints = Boolean(
            payload.startImage?.mediaId || payload.endImage?.mediaId || payload.imageRefs && payload.imageRefs.length > 0
          );
          const reusableBaseline = !needsFreshMediaFingerprints && cachedProjectMediaBaseline && cachedProjectMediaBaseline.projectId === payload.projectId && Date.now() - cachedProjectMediaBaseline.at < PROJECT_MEDIA_INDEX_CACHE_TTL_MS ? cachedProjectMediaBaseline.entries : null;
          const beforeRpcEntries = reusableBaseline ?? await fetchProjectMediaIndex(4e3);
          const rpcEntryAsbFp = (id) => {
            if (!id) return "";
            const low = id.toLowerCase();
            const match = beforeRpcEntries.find((entry) => entry.mediaId.toLowerCase() === low);
            return asbFingerprint(match?.thumbnailUrl || match?.previewUrl || "") ?? "";
          };
          let expectedStartAsbFp = rpcEntryAsbFp(payload.startImage?.mediaId);
          const expectedEndAsbFp = rpcEntryAsbFp(payload.endImage?.mediaId);
          const startFpArg = (id) => JSON.stringify(verifiedFrameFps(payload.projectId, id, [expectedStartAsbFp]));
          const endFpArg = (id) => JSON.stringify(verifiedFrameFps(payload.projectId, id, [expectedEndAsbFp]));
          const beforeRpcVideoIds = isVideoKind(payload.kind) ? beforeRpcEntries.filter((entry) => entry.mediaType === "VIDEO").map((entry) => entry.mediaId) : [];
          const beforeRpcImageIds = !isVideoKind(payload.kind) ? beforeRpcEntries.filter((entry) => entry.mediaType === "IMAGE").map((entry) => entry.mediaId) : [];
          const beforeVideoBaselineIds = [.../* @__PURE__ */ new Set([...beforeIds, ...beforeRpcVideoIds])];
          const beforeImageBaselineIds = [.../* @__PURE__ */ new Set([...beforeIds, ...beforeRpcImageIds])];
          const beforeImageBaselineSet = new Set(beforeImageBaselineIds.map((id) => id.toLowerCase()));
          throwIfGenerationAborted(requestId);
          if (!isExtendForwardPayload(payload)) {
            await setComposerMode(payload.kind);
          }
          const exactStartAlreadyBound = payload.kind === "i2v" && payload.startImage?.mediaId ? Boolean((await evalOnPage(
            `(${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(payload.startImage.mediaId)}, ${JSON.stringify(payload.projectId)}, 'start', ${startFpArg(payload.startImage.mediaId)})`
          ))?.ok) : false;
          if (payload.kind === "i2v" && !exactStartAlreadyBound) {
            const startImageId = payload.startImage?.mediaId;
            if (!startImageId) throw bridgeError("INVALID_INPUT", "Image-to-Video requires startImage.mediaId.", false);
            for (let esc = 0; esc < 4; esc += 1) {
              throwIfGenerationAborted(requestId);
              const hasPane = await evalOnPage(`Boolean([...document.querySelectorAll('.cdk-overlay-pane, .cdk-overlay-backdrop, [role="menu"][data-state="open"], .mat-mdc-menu-panel')].some((el) => el.getBoundingClientRect().width > 0))`);
              if (!hasPane) break;
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
              await waitWhileNotAborted(150, requestId);
            }
            const tileReadyBudgetMs = expectedStartAsbFp ? 2500 : START_FRAME_TILE_READY_TIMEOUT_MS;
            const tileReady = await pollUntil(async () => {
              throwIfGenerationAborted(requestId);
              return Boolean((await evalOnPage(
                `(${FLOW_EXACT_TILE_READY_SRC})(${JSON.stringify(startImageId)})`
              ))?.ready);
            }, { timeoutMs: tileReadyBudgetMs, intervalMs: 400 });
            let tileMenuClicked = false;
            if (tileReady) {
              const mediaCenter = await evalOnPage(
                `(${FLOW_SCROLL_TILE_CLEAR_OF_COMPOSER_SRC})(${JSON.stringify(startImageId)})`
              );
              if (mediaCenter?.ok && mediaCenter.x !== void 0 && mediaCenter.y !== void 0) {
                await pumpHiddenVirtualScrollFrame(target);
                await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
                  type: "mouseMoved",
                  x: mediaCenter.x,
                  y: mediaCenter.y
                });
                await waitWhileNotAborted(450, requestId);
                const moreVert = await evalOnPage(
                  `(${FLOW_FIND_TILE_MORE_BUTTON_SRC})(${JSON.stringify(startImageId)}, false)`
                );
                if (moreVert?.ok) {
                  if (!moreVert.openedDirectly && moreVert.x !== void 0 && moreVert.y !== void 0) {
                    await clickAt(moreVert.x, moreVert.y);
                  }
                  await waitWhileNotAborted(550, requestId);
                  let motionItem = await evalOnPage(
                    `(${FLOW_FIND_ANIMATE_MENU_ITEM_SRC})(false)`
                  );
                  if (!motionItem?.ok && !moreVert.openedDirectly) {
                    const directMore = await evalOnPage(
                      `(${FLOW_FIND_TILE_MORE_BUTTON_SRC})(${JSON.stringify(startImageId)}, true)`
                    );
                    if (directMore?.ok) {
                      await waitWhileNotAborted(450, requestId);
                      motionItem = await evalOnPage(
                        `(${FLOW_FIND_ANIMATE_MENU_ITEM_SRC})(false)`
                      );
                    }
                  }
                  for (let retry = 0; retry < 5 && !motionItem?.ok; retry += 1) {
                    await waitWhileNotAborted(180, requestId);
                    motionItem = await evalOnPage(
                      `(${FLOW_FIND_ANIMATE_MENU_ITEM_SRC})(false)`
                    );
                  }
                  if (motionItem?.ok) {
                    tileMenuClicked = true;
                    if (!motionItem.clickedDirectly && motionItem.x !== void 0 && motionItem.y !== void 0) {
                      await clickAt(motionItem.x, motionItem.y);
                      await waitWhileNotAborted(250, requestId);
                      const stillOpen = await evalOnPage(
                        `(${FLOW_FIND_ANIMATE_MENU_ITEM_SRC})(true)`
                      );
                      if (stillOpen?.ok) await waitWhileNotAborted(250, requestId);
                    } else {
                      await waitWhileNotAborted(300, requestId);
                    }
                  }
                }
              }
            }
            let bindCheckExpression = `(${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(startImageId)}, ${JSON.stringify(payload.projectId)}, 'start', ${startFpArg(startImageId)})`;
            let bindCheck;
            if (tileMenuClicked) {
              await pollUntil(async () => {
                throwIfGenerationAborted(requestId);
                bindCheck = await evalOnPage(bindCheckExpression);
                return Boolean(bindCheck?.ok);
              }, { timeoutMs: 4500 });
            }
            if (!bindCheck?.ok) {
              console.info("[FlowGraph] I2V tile Animate path left start slot unbound; recovering via Start Frame picker", {
                startImageId,
                reason: bindCheck?.reason ?? (tileReady ? "tile-menu-unactivated" : "tile-not-mounted")
              });
              const pickerResult = await bindFrameSlotViaPicker({
                target,
                tab: composerTab,
                expectedProjectId: payload.projectId,
                slot: "start",
                mediaId: startImageId,
                requestId,
                cachedRpcEntries: beforeRpcEntries,
                clearStaleEndOnModeSwitch: true
              });
              if (pickerResult.asbFp && pickerResult.asbFp !== expectedStartAsbFp) {
                expectedStartAsbFp = pickerResult.asbFp;
              }
              bindCheckExpression = `(${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(startImageId)}, ${JSON.stringify(payload.projectId)}, 'start', ${startFpArg(startImageId)})`;
              if (!pickerResult.ok) {
                console.info("[FlowGraph] I2V Start Frame picker did not verify immediately", JSON.stringify({
                  startImageId,
                  reason: pickerResult.reason ?? null,
                  hasFp: Boolean(expectedStartAsbFp)
                }));
              }
              await pollUntil(async () => {
                throwIfGenerationAborted(requestId);
                bindCheck = await evalOnPage(bindCheckExpression);
                return Boolean(bindCheck?.ok);
              }, { timeoutMs: START_FRAME_BIND_VERIFY_TIMEOUT_MS });
            }
            if (!bindCheck?.ok) {
              throw bridgeError(
                "MEDIA_FAILED",
                `Upstream image ${startImageId} was not bound as the Flow video start image (${bindCheck?.reason ?? "unknown"}).`,
                true
              );
            }
          }
          const safePrompt = expectedSubmittedPrompt(prompt);
          const normalizedPrompt = safePrompt;
          const readComposerText = async () => String(await evalOnPage(`(() => {
        const ed = document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
          || document.querySelector('.ProseMirror[contenteditable="true"]')
          || document.querySelector('[role="textbox"][contenteditable="true"]');
        return ed?.innerText || ed?.textContent || '';
      })()`) ?? "");
          let promptCommitted = composerPromptMatchesExpected(await readComposerText(), normalizedPrompt);
          const assertPromptReadyToSubmit = async () => {
            throwIfGenerationAborted(requestId);
            if (payload.kind === "t2v") await ensureT2VComposerClean(tab, payload.projectId, "verify");
            throwIfGenerationAborted(requestId);
            if (!composerPromptMatchesExpected(await readComposerText(), normalizedPrompt)) {
              throw bridgeError(
                "INVALID_INPUT",
                "Composer prompt does not match the submitted prompt. Generation aborted.",
                false
              );
            }
          };
          const extendForwardRun = isExtendForwardPayload(payload);
          const assertExtendModeReadyToSubmit = async () => {
            throwIfGenerationAborted(requestId);
            let chip = String(await evalOnPage(EXTEND_CHIP_TEXT_EXPRESSION) ?? "");
            if (!chip) {
              const again = await evalOnPage(EXTEND_ENGAGE_EXPRESSION);
              console.info("[FlowGraph] extend re-engage before submit", JSON.stringify(again ?? {}));
              chip = String(again?.chip ?? "");
            }
            if (!chip) {
              throw bridgeError(
                "MEDIA_FAILED",
                'EXTEND_MODE_NOT_ENGAGED: Flow left Extend ("M\u1EDF r\u1ED9ng") mode before Generate, so nothing was submitted.',
                false
              );
            }
            if (payload.modelLabel) {
              console.info("[FlowGraph Sync] Extend uses Flow-committed model", JSON.stringify({ requested: payload.modelLabel, committed: extendChipModelLabel(chip) }));
            }
          };
          const assertModeReadyToSubmit = async () => {
            if (extendForwardRun) return assertExtendModeReadyToSubmit();
            throwIfGenerationAborted(requestId);
            const chip = String(await evalOnPage(`(() => {
          const btn = document.querySelector('button.settings-trigger-button');
          return btn ? (btn.innerText || '').replace(/\\s+/g, ' ').trim() : '';
        })()`) ?? "");
            if (!canSubmitGenerateWithComposerMode({ kind: payload.kind, liveChipText: chip })) {
              throw bridgeError(
                "INVALID_INPUT",
                `Composer mode does not match ${payload.kind} (chip: ${chip || "none"}). Generation aborted.`,
                false
              );
            }
          };
          const assertModelReadyToSubmit = async () => {
            throwIfGenerationAborted(requestId);
            if (!payload.modelLabel) return;
            if (extendForwardRun) return;
            await bindRealtimeModelCached(tab, payload.modelLabel, { kind: payload.kind });
            throwIfGenerationAborted(requestId);
          };
          const assertMediaReadyToSubmit = async () => {
            throwIfGenerationAborted(requestId);
            if (payload.kind === "i2v") {
              const proof = await evalOnPage(
                `(${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(payload.startImage?.mediaId ?? "")}, ${JSON.stringify(payload.projectId)}, 'start', ${startFpArg(payload.startImage?.mediaId)})`
              );
              if (!proof?.ok) {
                throw bridgeError("MEDIA_FAILED", `Exact Start Frame changed before Generate (${proof?.reason ?? "unverified"}). Nothing was submitted.`, false);
              }
            }
            if (payload.kind === "interpolation") {
              const startId = payload.startImage?.mediaId;
              const endId = payload.endImage?.mediaId;
              const startBound = !startId || Boolean((await evalOnPage(
                `(${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(startId)}, ${JSON.stringify(payload.projectId)}, 'start', ${startFpArg(startId)})`
              ))?.ok);
              const endBound = !endId || Boolean((await evalOnPage(
                `(${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(endId)}, ${JSON.stringify(payload.projectId)}, 'end', ${endFpArg(endId)})`
              ))?.ok);
              if (!canSubmitGenerateWithMediaBindings({
                kind: "interpolation",
                hasStart: Boolean(startId),
                hasEnd: Boolean(endId),
                startBound,
                endBound
              })) {
                throw bridgeError(
                  "MEDIA_FAILED",
                  `Interpolation frames were not verified before Generate (start ${startId ?? "none"} bound=${startBound}, end ${endId ?? "none"} bound=${endBound}).`,
                  false
                );
              }
            }
            if (payload.kind === "t2i" && !(payload.imageRefs && payload.imageRefs.length > 0)) {
              await ensureT2VComposerClean(tab, payload.projectId, "verify");
            }
            if ((payload.kind === "reference" || payload.kind === "t2i") && payload.imageRefs && payload.imageRefs.length > 0) {
              const expected = payload.imageRefs.map((ref) => ref.mediaId.trim().toLowerCase());
              const buildPairs = (entries) => buildReferenceAsbPairs({
                rpcEntries: entries,
                verifiedByMediaId: expected.map((id) => {
                  const entry = entries.find((e) => e.mediaId.toLowerCase() === id);
                  return {
                    mediaId: id,
                    fps: verifiedFrameFps(payload.projectId, id, [
                      asbFingerprint(entry?.thumbnailUrl || entry?.previewUrl || "")
                    ])
                  };
                })
              });
              let applied = await evalOnPage(
                `(${FLOW_READ_REFERENCE_CHIP_IDS_SRC})(${JSON.stringify(buildPairs(beforeRpcEntries))})`
              ) ?? [];
              if (!referenceMediaExactlyBound(expected, applied) && (applied.includes("__unverified__") || beforeRpcEntries.length === 0)) {
                const freshEntries = await fetchProjectMediaIndex(8e3);
                if (freshEntries.length > 0) {
                  applied = await evalOnPage(
                    `(${FLOW_READ_REFERENCE_CHIP_IDS_SRC})(${JSON.stringify(buildPairs(freshEntries))})`
                  ) ?? [];
                }
              }
              const referenceBound = referenceMediaExactlyBound(expected, applied);
              if (!canSubmitGenerateWithMediaBindings({
                kind: payload.kind,
                hasRefs: true,
                referenceBound
              })) {
                throw bridgeError(
                  "MEDIA_FAILED",
                  `Flow Reference Media was not verified before Generate (requested ${expected.join(", ")}, bound ${applied.join(", ")}).`,
                  false
                );
              }
            }
          };
          if (!promptCommitted) {
            await timeoutable(chrome.tabs.sendMessage(tabId, {
              type: "FLOWGRAPH_SYNC_SUPPRESS_ECHO",
              field: "prompt",
              value: normalizedPrompt
            }), 2e3).catch(() => void 0);
            const editor = await evalOnPage(`(() => {
          const ed = document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
            || document.querySelector('.ProseMirror[contenteditable="true"]')
            || document.querySelector('[role="textbox"][contenteditable="true"]');
          if (!ed) return { ok: false };
          ed.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
          const rect = ed.getBoundingClientRect();
          return rect.width && rect.height
            ? { ok: true, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
            : { ok: false };
        })()`);
            if (editor?.ok && editor.x !== void 0 && editor.y !== void 0) {
              await clickAt(editor.x, editor.y);
              await waitWhileNotAborted(200, requestId);
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                type: "keyDown",
                key: "Control",
                code: "ControlLeft",
                windowsVirtualKeyCode: 17
              });
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                type: "rawKeyDown",
                key: "a",
                code: "KeyA",
                windowsVirtualKeyCode: 65,
                modifiers: 2
              });
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                type: "keyUp",
                key: "a",
                code: "KeyA",
                windowsVirtualKeyCode: 65,
                modifiers: 2
              });
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                type: "keyUp",
                key: "Control",
                code: "ControlLeft",
                windowsVirtualKeyCode: 17
              });
              await waitWhileNotAborted(randomPauseMs(80, 160), requestId);
              await debuggerSendCommand(target, "Input.insertText", { text: safePrompt });
              await waitWhileNotAborted(randomPauseMs(180, 320), requestId);
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                type: "keyDown",
                key: " ",
                code: "Space",
                text: " ",
                unmodifiedText: " ",
                windowsVirtualKeyCode: 32,
                nativeVirtualKeyCode: 32
              }).catch(() => void 0);
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                type: "keyUp",
                key: " ",
                code: "Space",
                windowsVirtualKeyCode: 32,
                nativeVirtualKeyCode: 32
              }).catch(() => void 0);
              await waitWhileNotAborted(randomPauseMs(60, 120), requestId);
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                type: "keyDown",
                key: "Backspace",
                code: "Backspace",
                windowsVirtualKeyCode: 8,
                nativeVirtualKeyCode: 8
              }).catch(() => void 0);
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                type: "keyUp",
                key: "Backspace",
                code: "Backspace",
                windowsVirtualKeyCode: 8,
                nativeVirtualKeyCode: 8
              }).catch(() => void 0);
              await waitWhileNotAborted(randomPauseMs(200, 360), requestId);
            }
          }
          const promptDeadline = Date.now() + 4e3;
          while (Date.now() < promptDeadline) {
            promptCommitted = composerPromptMatchesExpected(await readComposerText(), normalizedPrompt);
            if (promptCommitted) break;
            await waitWhileNotAborted(150, requestId);
          }
          if (!promptCommitted) {
            await assertPromptReadyToSubmit();
          }
          await waitWhileNotAborted(randomPauseMs(950, 1550), requestId);
          let generateButton = null;
          for (let attempt = 0; attempt < 12; attempt++) {
            throwIfGenerationAborted(requestId);
            generateButton = await evalOnPage(`(() => {
          const buttons = Array.from(document.querySelectorAll('button'));
          const gen = buttons.find((button) => {
            const aria = (button.getAttribute('aria-label') || '').trim().toLowerCase();
            if (button.classList.contains('generate-icon-button')
              || /b\u1EAFt \u0111\u1EA7u t\u1EA1o|start creat|begin creat/.test(aria)) {
              return true;
            }
            const icon = Array.from(button.querySelectorAll('i.google-symbols, .google-symbols'))
              .find((candidate) => (candidate.textContent || '').trim() === 'arrow_forward');
            return Boolean(icon);
          });
          if (!gen) {
            const warning = buttons.find((button) => {
              const r = button.getBoundingClientRect();
              if (!r.width || !r.height) return false;
              const aria = (button.getAttribute('aria-label') || '').trim();
              return button.classList.contains('prompt-warning-button')
                || /kh\xF4ng \u0111\u1EE7 t\xEDn d\u1EE5ng|insufficient credits?|not enough credits?/i.test(aria);
            });
            if (warning) {
              return {
                ok: false,
                reason: 'insufficient-credits',
                detail: (warning.getAttribute('aria-label') || warning.textContent || 'Insufficient credits').trim(),
              };
            }
            return { ok: false, reason: 'generate-button-not-found' };
          }

          // If disabled, click editor or dispatch input event to ensure Angular notices prompt commit
          if (gen.disabled || gen.getAttribute('aria-disabled') === 'true') {
            const ed = document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
              || document.querySelector('.ProseMirror[contenteditable="true"]')
              || document.querySelector('[role="textbox"][contenteditable="true"]');
            if (ed) {
              ed.dispatchEvent(new Event('input', { bubbles: true }));
              ed.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }

          gen.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
          const rect = gen.getBoundingClientRect();
          if (!rect.width || !rect.height) return { ok: false, reason: 'generate-button-not-visible' };
          return {
            ok: !gen.disabled && gen.getAttribute('aria-disabled') !== 'true',
            reason: (gen.disabled || gen.getAttribute('aria-disabled') === 'true') ? 'generate-button-disabled' : undefined,
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          };
        })()`);
            if (generateButton?.ok || generateButton?.reason === "insufficient-credits") break;
            await waitWhileNotAborted(600, requestId);
          }
          if (generateButton?.reason === "insufficient-credits") {
            throw bridgeError(
              "INSUFFICIENT_CREDITS",
              `Google Flow reported insufficient credits (${generateButton.detail || "not enough credits"}).`,
              false
            );
          }
          if (!generateButton?.ok || generateButton.x === void 0 || generateButton.y === void 0) {
            throw bridgeError(
              "INVALID_INPUT",
              `Google Flow Generate button is not ready (${generateButton?.reason ?? "unknown"}).`,
              true
            );
          }
          throwIfGenerationAborted(requestId);
          const measureGenerateButton = () => evalOnPage(`(() => {
          const gen = Array.from(document.querySelectorAll('button')).find((b) =>
            b.classList.contains('generate-icon-button'));
          if (!gen) return {};
          const rect = gen.getBoundingClientRect();
          if (!rect.width || !rect.height) return {};
          const x = rect.left + rect.width / 2;
          const y = rect.top + rect.height / 2;
          const hit = document.elementFromPoint(x, y);
          const hitOk = Boolean(hit && (hit === gen || gen.contains(hit)));
          return { x, y, disabled: Boolean(gen.disabled), hitOk };
        })()`);
          const clickAtCenter = async (x, y, opts) => {
            let targetX = x;
            let targetY = y;
            if (!opts?.isRetry) {
              for (let recheck = 0; recheck < 6; recheck += 1) {
                const live = await measureGenerateButton();
                if (live?.disabled) return;
                if (live?.hitOk && live.x !== void 0 && live.y !== void 0) {
                  targetX = live.x;
                  targetY = live.y;
                  break;
                }
                if (recheck < 5) await waitWhileNotAborted(150, requestId);
              }
            }
            await cdpClickAt(target, targetX, targetY, randomClickHoldMs(), requestId);
          };
          const promptConsumed = () => evalOnPage(`((expected) => {
          const ed = document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
            || document.querySelector('.ProseMirror[contenteditable="true"]')
            || document.querySelector('[role="textbox"][contenteditable="true"]');
          if (!ed) return false;
          const text = (ed.textContent || '').replace(/\\s+/g, ' ').trim();
          return text.length === 0 || !text.includes(expected);
        })(${JSON.stringify(normalizedPrompt)})`);
          let submitAccepted = false;
          const submitTrace = [];
          const submitStartedAt = Date.now();
          const capturedMediaIds = [];
          const observedAsbToMediaId = /* @__PURE__ */ new Map();
          const recordObservedMedia = (body) => {
            const excl = [...inputMediaIds, payload.projectId];
            for (const id of extractVideoUrlMediaIds(body, excl)) if (!capturedMediaIds.includes(id)) capturedMediaIds.push(id);
            for (const { fp, mediaId } of extractAsbMediaPairs(body, excl)) {
              const prev = observedAsbToMediaId.get(fp);
              if (!prev) observedAsbToMediaId.set(fp, mediaId);
              else if (prev !== mediaId) observedAsbToMediaId.set(fp, "__ambiguous__");
            }
          };
          const responseHintIds = [];
          const generateRequests = /* @__PURE__ */ new Map();
          const extendRpcRequestIds = /* @__PURE__ */ new Set();
          let extendRpcPending = 0;
          let extendRpcResponseCount = 0;
          let extendRpcHintCount = 0;
          const inputMediaIds = [
            payload.projectId,
            payload.startImage?.mediaId,
            payload.endImage?.mediaId,
            payload.videoInput?.mediaId,
            ...(payload.imageRefs ?? []).map((ref) => ref.mediaId)
          ].filter((id) => Boolean(id));
          let submitPostsLogged = 0;
          let flowNetworkErrorCode;
          const flowPostRequests = /* @__PURE__ */ new Map();
          const pendingPostDataChecks = /* @__PURE__ */ new Map();
          let flowErrorBodiesRead = 0;
          const collectionNetwork = collection ? new FlowUiCollectionNetworkTracker(normalizedPrompt, inputMediaIds) : void 0;
          if (collection) collection.network = collectionNetwork;
          let networkCaptureOpen = true;
          const observeCollectionNetwork = (method, p) => {
            if (!networkCaptureOpen || !collectionNetwork || !p.requestId) return;
            const id = p.requestId;
            if (method === "Network.requestWillBeSent" && p.request?.url) {
              if (collectionNetwork.onRequestWillBeSent(id, p.request.url, p.request.method, p.request.postData) !== "NEEDS_POST_DATA") return;
              void chrome.debugger.sendCommand(target, "Network.getRequestPostData", { requestId: id }).then((reply) => {
                if (networkCaptureOpen) collectionNetwork.onPostData(id, String(reply?.postData ?? ""));
              }).catch(() => {
                if (networkCaptureOpen) collectionNetwork.onPostData(id, void 0);
              });
            } else if ((method === "Network.loadingFinished" || method === "Network.loadingFailed") && collectionNetwork.isTracked(id)) {
              if (method === "Network.loadingFailed") {
                collectionNetwork.onResponseBody(id, "");
                return;
              }
              void chrome.debugger.sendCommand(target, "Network.getResponseBody", { requestId: id }).then((reply) => {
                if (!networkCaptureOpen) return;
                const r = reply ?? {};
                collectionNetwork.onResponseBody(id, r.base64Encoded ? atob(r.body ?? "") : String(r.body ?? ""));
              }).catch(() => {
                if (networkCaptureOpen) collectionNetwork.onResponseBody(id, "");
              });
            }
          };
          const handleLoadingFinished = async (reqId) => {
            const pendingCheck = pendingPostDataChecks.get(reqId);
            if (pendingCheck) {
              await Promise.race([
                pendingCheck.catch(() => void 0),
                new Promise((resolve) => setTimeout(resolve, 400))
              ]);
            }
            if (!networkCaptureOpen) return;
            if (generateRequests.has(reqId)) {
              const path = generateRequests.get(reqId);
              generateRequests.delete(reqId);
              const wasExtendRpc = extendRpcRequestIds.delete(reqId);
              void chrome.debugger.sendCommand(target, "Network.getResponseBody", { requestId: reqId }).then((reply) => {
                if (!networkCaptureOpen) return;
                const r = reply ?? {};
                const body = r.base64Encoded ? atob(r.body ?? "") : String(r.body ?? "");
                recordObservedMedia(body);
                const code = extractFlowErrorCode(body);
                if (code) {
                  flowNetworkErrorCode = code;
                  submitTrace.push(`neterr:${code}`);
                  if (/UNUSUAL_ACTIVITY|TOO_MUCH_TRAFFIC/i.test(code)) {
                    void flowGeneratePacer.observeError(new Error(code));
                  }
                }
                if (path?.endsWith("#be")) {
                  const hints = extractBatchexecuteUuids(body, inputMediaIds).slice(0, 8);
                  for (const id of hints) if (!responseHintIds.includes(id)) responseHintIds.push(id);
                  if (wasExtendRpc && !code && hints.length > 0) {
                    extendRpcResponseCount += 1;
                    extendRpcHintCount += hints.length;
                  }
                  console.info("[FlowGraph] generate response captured", JSON.stringify({ path, ids: hints, hint: true, code, bytes: body.length }));
                  submitTrace.push(`resphint${hints.length}`);
                  return;
                }
                const ids = extractGeneratedMediaIds(body, inputMediaIds);
                for (const id of ids) if (!capturedMediaIds.includes(id)) capturedMediaIds.push(id);
                console.info("[FlowGraph] generate response captured", JSON.stringify({ path, ids }));
                submitTrace.push(`resp${ids.length}`);
              }).catch(() => void 0).finally(() => {
                if (wasExtendRpc) extendRpcPending = Math.max(0, extendRpcPending - 1);
              });
            } else if (flowPostRequests.has(reqId)) {
              const path = flowPostRequests.get(reqId);
              flowPostRequests.delete(reqId);
              if (flowErrorBodiesRead >= 60) return;
              flowErrorBodiesRead += 1;
              void chrome.debugger.sendCommand(target, "Network.getResponseBody", { requestId: reqId }).then((reply) => {
                if (!networkCaptureOpen) return;
                const r = reply ?? {};
                const body = r.base64Encoded ? atob(r.body ?? "") : String(r.body ?? "");
                recordObservedMedia(body);
                const code = extractFlowErrorCode(body);
                if (code) {
                  if (/UNUSUAL_ACTIVITY|TOO_MUCH_TRAFFIC/i.test(code)) {
                    flowNetworkErrorCode = flowNetworkErrorCode ?? code;
                    submitTrace.push(`neterr:${code}`);
                    void flowGeneratePacer.observeError(new Error(code));
                  } else {
                    submitTrace.push("aux-neterr");
                  }
                  console.info("[FlowGraph] auxiliary flow error code", JSON.stringify({ path, code }));
                }
              }).catch(() => void 0);
            }
          };
          const onGenerateNetwork = (source, method, params) => {
            if (!networkCaptureOpen || source.tabId !== tabId) return;
            const p = params ?? {};
            observeCollectionNetwork(method, p);
            if (method === "Network.requestWillBeSent" && p.requestId && p.request?.url) {
              let path = "";
              try {
                const u = new URL(p.request.url);
                path = u.host + u.pathname;
              } catch {
                path = "";
              }
              if ((p.request.method ?? "").toUpperCase() === "POST" && submitPostsLogged < 20 && /googleapis|flow\.google/.test(path)) {
                submitPostsLogged += 1;
                console.info("[FlowGraph] submit POST", path);
              }
              if (isFlowGenerateRequest(p.request.url, p.request.method)) generateRequests.set(p.requestId, path);
              else if (isPromptCarryingBatchexecute(p.request.url, p.request.method, p.request.postData, normalizedPrompt)) {
                let rpc = "";
                try {
                  rpc = new URL(p.request.url).searchParams.get("rpcids") ?? "";
                } catch {
                  rpc = "";
                }
                generateRequests.set(p.requestId, `${path}?rpcids=${rpc}#be`);
                if (extendForwardRun && rpc === FLOW_EXTEND_RPC && !extendRpcRequestIds.has(p.requestId)) {
                  extendRpcRequestIds.add(p.requestId);
                  extendRpcPending += 1;
                }
                console.info("[FlowGraph] generate RPC detected", JSON.stringify({ path, rpc }));
                submitTrace.push(`rpc:${rpc}`);
                if (isExtendForwardPayload(payload) && extendSubmitUsedWrongRpc(rpc)) {
                  console.warn("[FlowGraph] EXTEND_WRONG_RPC", JSON.stringify({ rpc }));
                  submitTrace.push(`extend-wrong-rpc:${rpc}`);
                }
              } else if (p.request.hasPostData && !p.request.postData && /\/batchexecute\b/.test(p.request.url)) {
                const reqId = p.requestId;
                const reqUrl = p.request.url;
                flowPostRequests.set(reqId, path);
                const checkPromise = Promise.resolve(
                  chrome.debugger.sendCommand(target, "Network.getRequestPostData", { requestId: reqId })
                ).then((reply) => {
                  if (!networkCaptureOpen) return;
                  const postData = String(reply?.postData ?? "");
                  if (!isPromptCarryingBatchexecute(reqUrl, "POST", postData, normalizedPrompt)) return;
                  let rpc = "";
                  try {
                    rpc = new URL(reqUrl).searchParams.get("rpcids") ?? "";
                  } catch {
                    rpc = "";
                  }
                  generateRequests.set(reqId, `${path}?rpcids=${rpc}#be`);
                  flowPostRequests.delete(reqId);
                  if (extendForwardRun && rpc === FLOW_EXTEND_RPC && !extendRpcRequestIds.has(reqId)) {
                    extendRpcRequestIds.add(reqId);
                    extendRpcPending += 1;
                  }
                  console.info("[FlowGraph] generate RPC detected", JSON.stringify({ path, rpc, lazy: true }));
                  submitTrace.push(`rpc:${rpc}`);
                }).catch(() => void 0).finally(() => {
                  pendingPostDataChecks.delete(reqId);
                });
                pendingPostDataChecks.set(reqId, checkPromise);
              } else if ((p.request.method ?? "").toUpperCase() === "POST" && /googleapis|flow\.google/.test(path)) flowPostRequests.set(p.requestId, path);
            } else if (method === "Network.loadingFailed" && p.requestId) {
              if (extendRpcRequestIds.delete(p.requestId)) {
                extendRpcPending = Math.max(0, extendRpcPending - 1);
              }
              pendingPostDataChecks.delete(p.requestId);
              generateRequests.delete(p.requestId);
              flowPostRequests.delete(p.requestId);
            } else if (method === "Network.responseReceived" && p.requestId) {
              const status = Number(params.response?.status ?? 0);
              if (status >= 400 && (generateRequests.has(p.requestId) || pendingPostDataChecks.has(p.requestId))) {
                flowNetworkErrorCode = flowNetworkErrorCode ?? `http${status}`;
                submitTrace.push(`neterr:http${status}`);
              }
            } else if (method === "Network.loadingFinished" && p.requestId) {
              if (generateRequests.has(p.requestId) || flowPostRequests.has(p.requestId) || pendingPostDataChecks.has(p.requestId)) {
                void handleLoadingFinished(p.requestId);
              }
            }
          };
          if (activeGenerateNetworkListener) chrome.debugger.onEvent.removeListener(activeGenerateNetworkListener);
          activeGenerateNetworkListener = onGenerateNetwork;
          chrome.debugger.onEvent.addListener(onGenerateNetwork);
          await debuggerSendCommand(target, "Network.enable", {}).catch(() => void 0);
          const buildFailureBaseline = (cards) => {
            const counts = /* @__PURE__ */ new Map();
            for (const entry of cards) {
              const sig = `${entry.raw.slice(0, 320)}|${entry.promptSnippet.slice(0, 120)}`;
              counts.set(sig, (counts.get(sig) ?? 0) + 1);
            }
            return counts;
          };
          const readFlowFailureCard = async (viaScripting = false) => {
            const scanFlowFailureCardsInDom = () => {
              const headingRe = /^(?:⚠️\s*)?(Không thành công|Failed|Generation failed|Something went wrong|Unable to generate|Could(?:n't| not) generate)$/i;
              const providerRefusalRe = /lợi ích của các nhà cung cấp|nhà cung cấp nội dung bên thứ ba|third[- ]?party content|Vui lòng chỉnh sửa câu lệnh/i;
              const leaves = [...document.querySelectorAll("body *")].filter((e) => {
                if (e.children.length > 0) return false;
                const r = e.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) return false;
                const t = (e.textContent || "").trim();
                return headingRe.test(t) || t.length <= 260 && providerRefusalRe.test(t) && !e.closest('[contenteditable="true"], textarea, input');
              });
              const seenCards = /* @__PURE__ */ new Set();
              const cards2 = [];
              const label = (b) => ((b.innerText || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.title || "")).trim();
              for (const leaf of leaves) {
                let card = leaf;
                for (let i = 0; i < 6 && card.parentElement; i += 1) {
                  const next = card.parentElement;
                  if (next === document.body || next.tagName === "MAIN" || next.querySelectorAll("[data-media-id]").length > 1) break;
                  if ((next.textContent || "").length > 2e3) break;
                  card = next;
                  if (card.querySelectorAll("button").length >= 2) break;
                }
                if (seenCards.has(card)) continue;
                seenCards.add(card);
                const raw = [...card.querySelectorAll("*")].filter((e) => e.children.length === 0 && !e.closest("button,mat-icon,i,.material-icons,.material-symbols-outlined,.google-symbols")).map((e) => (e.textContent || "").trim()).filter(Boolean).join(" \xB7 ").slice(0, 1e3);
                const tileEl = card.closest('flow-tile-container, flow-image-tile, flow-video-tile, [data-tile-id], [role="listitem"]') || card;
                const tileText = (tileEl.innerText || tileEl.textContent || "").replace(/\s+/g, " ").trim().slice(0, 1e3);
                const promptEl = tileEl.querySelector(".prompt-text, flow-expandable-prompt");
                const promptSnippet = (promptEl?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 400);
                const btn = [...card.querySelectorAll("button")].find(
                  (b) => /refresh|thử lại|retry/i.test(label(b)) && !/delete|undo|xóa|hoàn tác/i.test(label(b))
                );
                const r = btn ? btn.getBoundingClientRect() : null;
                cards2.push({
                  raw,
                  tileText,
                  promptSnippet,
                  rx: r && r.width > 0 ? r.x + r.width / 2 : -1,
                  ry: r && r.width > 0 ? r.y + r.height / 2 : -1
                });
              }
              return cards2;
            };
            const cards = viaScripting ? await chrome.scripting.executeScript({ target: { tabId }, func: scanFlowFailureCardsInDom }).then((res) => res?.[0]?.result ?? []).catch(() => []) : await evalOnPage(`(${scanFlowFailureCardsInDom.toString()})()`) ?? [];
            const last = cards[cards.length - 1];
            return {
              count: cards.length,
              cards,
              raw: last?.raw ?? "",
              rx: last?.rx ?? -1,
              ry: last?.ry ?? -1
            };
          };
          const baselineFailureSnapshot = await readFlowFailureCard();
          let failCardsAtSubmit = baselineFailureSnapshot.count;
          let baselineFailureSigs = buildFailureBaseline(baselineFailureSnapshot.cards);
          const composerSnapshot = () => evalOnPage(`(() => {
          const gen = Array.from(document.querySelectorAll('button')).find((b) =>
            b.classList.contains('generate-icon-button'));
          const ed = document.querySelector('.ProseMirror[contenteditable="true"]')
            || document.querySelector('[data-slate-editor="true"][contenteditable="true"]');
          const ae = document.activeElement;
          const chip = Array.from(document.querySelectorAll('.agent-mode-chip')).map((c) =>
            (c.getAttribute('aria-pressed') || c.className.includes('active') ? 'on' : 'off'))[0] || 'none';
          return 'focus=' + (ae ? ae.tagName + '.' + (typeof ae.className === 'string' ? ae.className.trim().split(/\\s+/)[0] : '') : 'null')
            + ' btn=' + (gen ? (gen.disabled ? 'dis' : 'en') : 'none')
            + ' tiles=' + document.querySelectorAll('[data-media-id]').length
            + ' agent=' + chip
            + ' ed=' + ((ed && ed.textContent) || '').replace(/\\s+/g, ' ').slice(0, 24);
        })()`);
          const composerDiag = () => evalOnPage(`(() => {
          const chip = Array.from(document.querySelectorAll('button'))
            .map((b) => (b.innerText || '').replace(/\\s+/g, ' ').trim())
            .find((t) => t.includes('Video \xB7') || t.includes('Nano Banana')) || 'nochip';
          const swap = Array.from(document.querySelectorAll('button')).find((b) =>
            Array.from(b.querySelectorAll('i,span')).some((i) => (i.textContent || '').trim() === 'swap_horiz'));
          const root = swap?.previousElementSibling;
          const bound = root ? (root.querySelector('img,video') ? 'bound' : 'empty') : 'noslot';
          return 'chip=' + chip.slice(0, 22) + ' slot=' + bound
            + ' vtiles=' + document.querySelectorAll('flow-video-tile').length
            + ' posters=' + Array.from(document.querySelectorAll('flow-video-tile img'))
              .filter((i) => Boolean(i.currentSrc || i.src)).length
            + ' tiles=' + document.querySelectorAll('[data-media-id]').length;
        })()`);
          const composerDiagViaScripting = async () => {
            try {
              const results = await chrome.scripting.executeScript({
                target: { tabId },
                func: () => {
                  const chip = Array.from(document.querySelectorAll("button")).map((b) => (b.innerText || b.textContent || "").replace(/\s+/g, " ").trim()).find((t) => t.includes("Video \xB7") || t.includes("Nano Banana")) || "nochip";
                  const swap = Array.from(document.querySelectorAll("button")).find((b) => Array.from(b.querySelectorAll("i,span")).some((i) => (i.textContent || "").trim() === "swap_horiz"));
                  const root = swap?.previousElementSibling;
                  const bound = root ? root.querySelector("img,video") ? "bound" : "empty" : "noslot";
                  return "chip=" + chip.slice(0, 22) + " slot=" + bound + " vtiles=" + document.querySelectorAll("flow-video-tile").length + " posters=" + Array.from(document.querySelectorAll("flow-video-tile img")).filter((i) => Boolean(i.currentSrc || i.src)).length + " tiles=" + document.querySelectorAll("[data-media-id]").length;
                }
              });
              return String(results?.[0]?.result ?? "noeval");
            } catch {
              return "noeval";
            }
          };
          const checkSubmitRefusal = () => {
            if (/UNUSUAL_ACTIVITY|TOO_MUCH_TRAFFIC/i.test(flowNetworkErrorCode ?? "")) {
              throw bridgeError("MEDIA_FAILED", "PUBLIC_ERROR_UNUSUAL_ACTIVITY: Google Flow refused generation; no resubmit.", false);
            }
          };
          if (collection) collection.stage = "submit";
          for (let attempt = 0; attempt < (payload.kind === "t2v" ? 1 : 4) && !submitAccepted; attempt += 1) {
            throwIfGenerationAborted(requestId);
            if (attempt > 0) await waitWhileNotAborted(1500, requestId);
            const measured = await measureGenerateButton();
            submitTrace.push(`a${attempt}:${measured === void 0 ? "EVAL_UNDEF" : `x${Math.round(measured.x ?? -1)}y${Math.round(measured.y ?? -1)}d${measured.disabled ? 1 : 0}h${measured.hitOk ? 1 : 0}`}`);
            const fresh = measured ?? {};
            if (fresh.x === void 0 || fresh.y === void 0) {
              continue;
            }
            if (fresh.disabled) {
              if (await promptConsumed()) {
                submitAccepted = true;
                break;
              }
              continue;
            }
            if (!fresh.hitOk) {
              continue;
            }
            throwIfGenerationAborted(requestId);
            await assertScalarReadyToSubmit();
            await assertModeReadyToSubmit();
            await assertModelReadyToSubmit();
            await assertPromptReadyToSubmit();
            await assertMediaReadyToSubmit();
            throwIfGenerationAborted(requestId);
            checkSubmitRefusal();
            flowGeneratePacer.admissionCheck()();
            const submitRecorded = flowGeneratePacer.recordSubmit();
            try {
              await clickAtCenter(fresh.x, fresh.y);
            } finally {
              await submitRecorded;
            }
            for (let settle = 0; settle < (extendForwardRun && extendRpcPending > 0 ? 24 : 12) && !submitAccepted; settle += 1) {
              throwIfGenerationAborted(requestId);
              await waitWhileNotAborted(500, requestId);
              const consumed = await promptConsumed();
              const extendRpcConfirmed = isExtendRpcSubmitConfirmed({
                extendForward: extendForwardRun,
                extendRpcResponseCount,
                extendRpcHintCount,
                flowNetworkErrorCode
              });
              if (settle === 2 || settle === 11) {
                const snap = await composerSnapshot();
                submitTrace.push(`a${attempt}s${settle}:${consumed === void 0 ? "EVAL_UNDEF" : consumed ? "CONSUMED" : "TYPED"}{${snap ?? "noeval"}}`);
              }
              if (consumed || extendRpcConfirmed) {
                submitAccepted = true;
                if (!consumed && extendRpcConfirmed) submitTrace.push("extend-rpc-confirmed");
              }
            }
            if (collection) break;
            if (!submitAccepted && (generateRequests.size > 0 || pendingPostDataChecks.size > 0)) {
              for (let extraSettle = 0; extraSettle < 8 && !submitAccepted; extraSettle += 1) {
                throwIfGenerationAborted(requestId);
                checkSubmitRefusal();
                await waitWhileNotAborted(500, requestId);
                if (await promptConsumed()) {
                  submitAccepted = true;
                  break;
                }
              }
              checkSubmitRefusal();
            }
            if (!submitAccepted && payload.kind !== "t2v") {
              if (generateRequests.size > 0 || pendingPostDataChecks.size > 0) continue;
              await assertScalarReadyToSubmit();
              await assertModeReadyToSubmit();
              await assertModelReadyToSubmit();
              await assertPromptReadyToSubmit();
              await evalOnPage(`(() => {
            const ed = document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
              || document.querySelector('.ProseMirror[contenteditable="true"]')
              || document.querySelector('[role="textbox"][contenteditable="true"]');
            if (ed) ed.focus();
          })()`);
              await waitWhileNotAborted(300, requestId);
              await assertMediaReadyToSubmit();
              throwIfGenerationAborted(requestId);
              checkSubmitRefusal();
              flowGeneratePacer.admissionCheck()();
              const enterRecorded = flowGeneratePacer.recordSubmit();
              try {
                await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                  type: "rawKeyDown",
                  key: "Enter",
                  code: "Enter",
                  windowsVirtualKeyCode: 13,
                  nativeVirtualKeyCode: 13
                });
                await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                  type: "keyUp",
                  key: "Enter",
                  code: "Enter",
                  windowsVirtualKeyCode: 13,
                  nativeVirtualKeyCode: 13
                });
              } finally {
                await enterRecorded;
              }
              for (let settle = 0; settle < (extendForwardRun && extendRpcPending > 0 ? 24 : 12) && !submitAccepted; settle += 1) {
                throwIfGenerationAborted(requestId);
                await waitWhileNotAborted(500, requestId);
                const consumed = await promptConsumed();
                const extendRpcConfirmed = isExtendRpcSubmitConfirmed({
                  extendForward: extendForwardRun,
                  extendRpcResponseCount,
                  extendRpcHintCount,
                  flowNetworkErrorCode
                });
                if (consumed || extendRpcConfirmed) {
                  submitAccepted = true;
                  if (!consumed && extendRpcConfirmed) submitTrace.push("extend-rpc-confirmed");
                }
              }
              submitTrace.push(`a${attempt}enter:${submitAccepted ? "CONSUMED" : "TYPED"}`);
            }
          }
          if (!submitAccepted) {
            throw bridgeError(
              "PROVIDER_ERROR",
              `Flow submission is unconfirmed or its queue is full. Check the Flow tab before retrying; no automatic resubmit. Trace ${submitTrace.join(" | ")}`,
              false
            );
          }
          const pipelined = false;
          if (pipelined) {
            networkCaptureOpen = false;
            chrome.debugger.onEvent.removeListener(onGenerateNetwork);
            if (activeGenerateNetworkListener === onGenerateNetwork) activeGenerateNetworkListener = void 0;
            await releaseFlowDebuggerSession(target, debuggerOwned);
            debuggerOwned = false;
            attached = false;
            lease.yield();
          }
          const maxWaitMs = isVideoKind(payload.kind) ? MEDIA_WAIT_VIDEO_MS : MEDIA_WAIT_IMAGE_MS;
          const startMs = Date.now();
          let waitTick = 0;
          let lastAttributionMs = 0;
          const openedDisprovedPosterTokens = /* @__PURE__ */ new Set();
          const rpcSkippedPosterTokens = /* @__PURE__ */ new Set();
          const disprovedMediaIds = /* @__PURE__ */ new Set();
          const wantVideo = isVideoKind(payload.kind);
          let flowRetriesUsed = 0;
          const pickTargetFailureCard = (snapshot) => {
            const seenCounts = /* @__PURE__ */ new Map();
            const newCards = [];
            for (const entry of snapshot.cards) {
              const sig = `${entry.raw.slice(0, 320)}|${entry.promptSnippet.slice(0, 120)}`;
              const seen = (seenCounts.get(sig) ?? 0) + 1;
              seenCounts.set(sig, seen);
              if (seen > (baselineFailureSigs.get(sig) ?? 0)) {
                newCards.push(entry);
              }
            }
            const candidates = newCards.length > 0 ? newCards : snapshot.cards;
            const cleanFlowWords = (rawText) => rawText.split(" \xB7 ").filter((part) => part.length < 12 || !normalizedPrompt.includes(part)).join(" \xB7 ").slice(0, 320);
            const analyzed = candidates.map((entry) => {
              const hasOwnPrompt = normalizedPrompt.length >= 16 && (editorPromptMatches(entry.promptSnippet, prompt) || editorPromptMatches(entry.tileText, prompt));
              const looksForeign = pipelined && entry.promptSnippet.length >= 20 && normalizedPrompt.length >= 16 && !editorPromptMatches(entry.promptSnippet, prompt);
              return {
                entry,
                cleanedRaw: cleanFlowWords(entry.raw),
                hasOwnPrompt,
                looksForeign
              };
            });
            return analyzed.find((c) => c.hasOwnPrompt) ?? analyzed.find((c) => !c.looksForeign);
          };
          const handleFlowFailure = async () => {
            const snapshot = await readFlowFailureCard(pipelined);
            if (snapshot.count <= failCardsAtSubmit) return;
            const matchedCard = pickTargetFailureCard(snapshot);
            if (!matchedCard) return;
            const cardRaw = matchedCard.cleanedRaw || snapshot.raw.slice(0, 320);
            let kind = classifyFlowFailure(cardRaw, flowNetworkErrorCode);
            if (kind === "TRANSIENT" && !flowNetworkErrorCode && (pendingPostDataChecks.size > 0 || generateRequests.size > 0)) {
              await waitWhileNotAborted(400, requestId);
              kind = classifyFlowFailure(cardRaw, flowNetworkErrorCode);
            }
            submitTrace.push(`w${Math.round((Date.now() - submitStartedAt) / 1e3)}s:flow-fail:${kind}${flowNetworkErrorCode ? `:${flowNetworkErrorCode}` : ""}`);
            console.warn("[FlowGraph] Flow failure card", JSON.stringify({ kind, raw: cardRaw, code: flowNetworkErrorCode, retriesUsed: flowRetriesUsed, pipelined }));
            const plan = planFlowFailureResponse(kind, flowRetriesUsed);
            if (plan.action === "RETRY" && matchedCard.entry.rx >= 0 && !collection) {
              await waitWhileNotAborted(plan.delayMs, requestId);
              const recheckedKind = classifyFlowFailure(cardRaw, flowNetworkErrorCode);
              if (recheckedKind !== "TRANSIENT") {
                throw bridgeError(
                  "MEDIA_FAILED",
                  formatFlowFailureMessage({ kind: recheckedKind, raw: cardRaw, code: flowNetworkErrorCode, retries: flowRetriesUsed, trace: submitTrace.join(" | ") }),
                  false
                );
              }
              flowGeneratePacer.admissionCheck()();
              await flowGeneratePacer.waitTurn(() => throwIfGenerationAborted(requestId));
              throwIfGenerationAborted(requestId);
              const againSnapshot = await readFlowFailureCard(pipelined);
              const againCard = againSnapshot.count > failCardsAtSubmit ? pickTargetFailureCard(againSnapshot) : void 0;
              if (againCard && againCard.entry.rx >= 0) {
                flowRetriesUsed += 1;
                const retryRecorded = flowGeneratePacer.recordSubmit();
                try {
                  if (pipelined) {
                    await lease.acquire();
                    let retryOwned = false;
                    try {
                      const retrySession = await acquireFlowDebuggerSession(target);
                      retryOwned = retrySession.owned;
                      debuggerOwned = retryOwned;
                      attached = true;
                      if (!retrySession.reused) await ensureInputReachable(target);
                      await clickAtCenter(againCard.entry.rx, againCard.entry.ry, { isRetry: true });
                    } finally {
                      if (retryOwned || attached) {
                        await releaseFlowDebuggerSession(target, retryOwned);
                        debuggerOwned = false;
                        attached = false;
                      }
                      lease.yield();
                    }
                  } else {
                    await clickAtCenter(againCard.entry.rx, againCard.entry.ry, { isRetry: true });
                  }
                } finally {
                  await retryRecorded;
                }
                submitTrace.push(`retry${flowRetriesUsed}`);
                console.info("[FlowGraph] Flow retry clicked", JSON.stringify({ retry: flowRetriesUsed, afterMs: plan.delayMs }));
                await waitWhileNotAborted(3e3, requestId);
                const postRetrySnapshot = await readFlowFailureCard(pipelined);
                failCardsAtSubmit = Math.min(againSnapshot.count, postRetrySnapshot.count);
                baselineFailureSigs = buildFailureBaseline(postRetrySnapshot.cards);
                flowNetworkErrorCode = void 0;
                return;
              }
            }
            throw bridgeError(
              "MEDIA_FAILED",
              formatFlowFailureMessage({ kind, raw: cardRaw, code: flowNetworkErrorCode, retries: flowRetriesUsed, trace: submitTrace.join(" | ") }),
              false
            );
          };
          try {
            const captchaGraceMs = 25e3;
            const detectInteractiveCaptcha = () => evalOnPage(
              `(()=>{for(const f of document.querySelectorAll('iframe')){if(!/recaptcha/i.test(f.src||''))continue;const r=f.getBoundingClientRect();if(r.width<120||r.height<40)continue;const cx=r.x+r.width/2,cy=r.y+r.height/2;if(cx<0||cy<0||cx>=innerWidth||cy>=innerHeight)continue;let el=f,vis=true;while(el){const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)===0){vis=false;break}el=el.parentElement}if(!vis)continue;const hit=document.elementFromPoint(cx,cy);if(hit&&(hit===f||f.contains(hit)))return true}return false})()`
            );
            const readVideoPosterTokensViaScripting = async () => {
              try {
                const results = await chrome.scripting.executeScript({
                  target: { tabId },
                  func: () => {
                    const key = (el) => {
                      const s = el.currentSrc || el.src || "";
                      if (!s) return "";
                      try {
                        const u = new URL(s, location.href);
                        const asb = u.pathname.match(/\/asb\/([A-Za-z0-9_-]+)/);
                        if (asb) return "asb:" + asb[1];
                        return "p:" + u.host + u.pathname;
                      } catch {
                        return "r:" + s.split("?")[0].slice(-80);
                      }
                    };
                    return Array.from(document.querySelectorAll("flow-video-tile")).map((t) => {
                      const img = t.querySelector("img");
                      return img ? key(img) : "";
                    });
                  }
                });
                return results?.[0]?.result ?? [];
              } catch {
                return [];
              }
            };
            const readImagePromptText = async (candidateId) => {
              const result = await evalOnPage(`(async (id) => {
                const el = Array.from(document.querySelectorAll('img, [data-media-id]')).find((candidate) => {
                  const src = String(candidate.getAttribute('src') || candidate.src || '');
                  const attr = String(candidate.getAttribute('data-media-id') || '');
                  return attr === id || src.includes(id);
                });
                if (!el) return { text: '', panelOpened: false };
                const tile = el.closest('flow-tile-container, flow-image-tile') || el.closest('[role="button"]') || el.parentElement;
                if (!tile) return { text: '', panelOpened: false };
                const footerBtn = tile.querySelector('.footer-left');
                if (footerBtn) {
                  const alreadyOpen = Boolean(document.querySelector('flow-info-panel'));
                  if (!alreadyOpen) footerBtn.click();
                  let fullText = '';
                  for (let tick = 0; tick < 6; tick += 1) {
                    await new Promise((r) => setTimeout(r, 150));
                    const infoPanel = document.querySelector('flow-info-panel');
                    const promptEl = infoPanel?.querySelector('flow-expandable-prompt .prompt-text') || infoPanel;
                    fullText = promptEl ? (promptEl.innerText || '').replace(/\\s+/g, ' ').trim() : '';
                    if (fullText) break;
                  }
                  return { text: fullText || (tile.innerText || '').replace(/\\s+/g, ' ').trim(), panelOpened: true };
                }
                return { text: (tile.innerText || '').replace(/\\s+/g, ' ').trim(), panelOpened: false };
              })(${JSON.stringify(candidateId)})`) ?? { text: "", panelOpened: false };
              if (result.panelOpened) {
                for (let esc = 0; esc < 4; esc += 1) {
                  const stillOpen = await evalOnPage(`(() => {
              const p = document.querySelector('flow-info-panel');
              if (!p) return false;
              const r = p.getBoundingClientRect();
              return r.width > 2 && r.height > 2;
            })()`).catch(() => false);
                  if (!stillOpen) break;
                  await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                    type: "keyDown",
                    key: "Escape",
                    code: "Escape",
                    windowsVirtualKeyCode: 27
                  }).catch(() => void 0);
                  await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
                    type: "keyUp",
                    key: "Escape",
                    code: "Escape",
                    windowsVirtualKeyCode: 27
                  }).catch(() => void 0);
                  await waitWhileNotAborted(140, requestId);
                }
                await evalOnPage(`((id) => {
            const p = document.querySelector('flow-info-panel');
            if (!p) return;
            const r = p.getBoundingClientRect();
            if (r.width <= 2 || r.height <= 2) return;
            const closeBtn = p.querySelector('button[aria-label*="Close" i], button[aria-label*="\u0110\xF3ng" i]');
            if (closeBtn) { closeBtn.click(); return; }
            const el = Array.from(document.querySelectorAll('img, [data-media-id]')).find((c) =>
              String(c.getAttribute('data-media-id') || '') === id || String(c.getAttribute('src') || c.src || '').includes(id));
            const tile = el?.closest('flow-tile-container, flow-image-tile');
            tile?.querySelector('.footer-left')?.click();
          })(${JSON.stringify(candidateId)})`).catch(() => void 0);
              }
              return result.text;
            };
            const collectionMatches = /* @__PURE__ */ new Set();
            const collectionTick = async (timedOut) => {
              if (!collection || !collectionNetwork) return void 0;
              collection.stage = "attribution";
              const snapshot = collectionNetwork.snapshot();
              const current = await readMediaIds() ?? [];
              const domNewIds = current.filter((id) => !beforeImageBaselineSet.has(id.toLowerCase()));
              const responseCandidateIds = snapshot.responses.flatMap((ids) => ids ?? []).filter((id) => !beforeImageBaselineSet.has(id.toLowerCase()));
              const shouldPollRpc = timedOut || domNewIds.length > 0 || responseCandidateIds.length > 0 || waitTick % 4 === 0;
              const rpcIndex = shouldPollRpc ? await fetchProjectMediaIndex() : [];
              const rpcById = new Map(
                rpcIndex.filter((entry) => entry.mediaType === "IMAGE").map((entry) => [entry.mediaId.toLowerCase(), entry])
              );
              const rpcNewIds = rpcIndex.filter((entry) => entry.mediaType === "IMAGE" && !beforeImageBaselineSet.has(entry.mediaId.toLowerCase())).map((entry) => entry.mediaId);
              const mergedIds = [];
              const seenLower = /* @__PURE__ */ new Set();
              for (const id of [...responseCandidateIds, ...domNewIds, ...rpcNewIds]) {
                const low = id.toLowerCase();
                if (seenLower.has(low) || beforeImageBaselineSet.has(low)) continue;
                seenLower.add(low);
                mergedIds.push(id);
              }
              const newIds = mergedIds.slice(0, collection.count + 6);
              const claimedIds = [];
              const candidates = [];
              for (const id of newIds) {
                if (collectionMatches.has(id)) {
                  candidates.push({ mediaId: id, matchedPrompt: true });
                  continue;
                }
                if (await isMediaIdClaimed(payload.projectId, id, "IMAGE")) {
                  claimedIds.push(id);
                  continue;
                }
                const rpcEntry = rpcById.get(id.toLowerCase());
                let matched = Boolean(rpcEntry?.prompt && exactEditorPromptMatches(rpcEntry.prompt, normalizedPrompt));
                if (!matched && domNewIds.some((domId) => domId.toLowerCase() === id.toLowerCase())) {
                  matched = exactEditorPromptMatches(await readImagePromptText(id), normalizedPrompt);
                }
                if (matched) collectionMatches.add(id);
                candidates.push({ mediaId: id, matchedPrompt: matched });
              }
              const fail = async (code, message, reason) => {
                collection.reason = reason;
                const responseIds = snapshot.responses.flatMap((ids) => ids ?? []);
                for (const id of [...collectionMatches, ...responseIds]) {
                  if (!collection.orphanIds.includes(id)) collection.orphanIds.push(id);
                }
                for (const id of collectionMatches) {
                  await markMediaIdClaimed(payload.projectId, id, "IMAGE");
                  emitGenerateProgress(requestId, id);
                }
                throw Object.assign(bridgeError(code, message, false), { reason });
              };
              if (snapshot.rpcErrorCodes.length > 0) {
                return fail("PROVIDER_ERROR", "Google Flow refused part of the image batch; inspect Flow before retrying.", "BATCH_RPC_ERROR");
              }
              const verdict = selectAttributedImageCollection({
                count: collection.count,
                baselineIds: beforeImageBaselineIds,
                claimedIds,
                candidates,
                responses: snapshot.responses,
                pendingRequests: snapshot.unverified,
                timedOut
              });
              collection.matchedCount = verdict.state === "COMPLETE" ? verdict.mediaIds.length : verdict.matched;
              if (verdict.state === "PENDING") return void 0;
              if (verdict.state === "AMBIGUOUS") {
                return fail("BATCH_PROTOCOL_ERROR", `Flow UI image batch attribution was ambiguous (${verdict.reason}); inspect Flow before retrying.`, verdict.reason);
              }
              if (verdict.state === "PARTIAL") {
                return fail("BATCH_PARTIAL_RESULT", `Flow UI image batch produced ${verdict.matched}/${collection.count} verified images; inspect Flow before retrying.`, "BATCH_PARTIAL_RESULT");
              }
              const readyPreviewById = /* @__PURE__ */ new Map();
              for (const mediaId of verdict.mediaIds) {
                const rpcEntry = rpcById.get(mediaId.toLowerCase());
                const readiness = await confirmImageReady(mediaId, rpcEntry);
                if (!readiness.ready && !timedOut) {
                  return void 0;
                }
                if (readiness.previewUrl) readyPreviewById.set(mediaId.toLowerCase(), readiness.previewUrl);
              }
              for (const mediaId of verdict.mediaIds) {
                await markMediaIdClaimed(payload.projectId, mediaId, "IMAGE");
                emitGenerateProgress(requestId, mediaId);
              }
              const refs = [];
              for (const mediaId of verdict.mediaIds) {
                const rpcPreview = rpcById.get(mediaId.toLowerCase())?.previewUrl;
                const resolvedPreview = readyPreviewById.get(mediaId.toLowerCase()) || pickBestFlowImagePreviewUrl(rpcPreview) || await resolveRedirectSafe(mediaId, "IMAGE", payload.projectId);
                refs.push({ mediaId, type: "IMAGE", projectId: payload.projectId, previewUrl: resolvedPreview, mimeType: "image/jpeg", completedViaUi: true });
              }
              collection.refs = refs;
              submitTrace.push(`collection:${refs.length}/${collection.count}`);
              return refs[0];
            };
            const pollIntervalMs = wantVideo ? 4e3 : 2e3;
            while (Date.now() - startMs < maxWaitMs) {
              await waitWhileNotAborted(pollIntervalMs, requestId);
              throwIfGenerationAborted(requestId);
              const elapsed = Date.now() - startMs;
              waitTick += 1;
              await handleFlowFailure();
              if (!wantVideo && collection) {
                const done = await collectionTick(Date.now() - startMs + pollIntervalMs >= maxWaitMs);
                if (done) return done;
                if (elapsed >= captchaGraceMs && await detectInteractiveCaptcha()) {
                  throw bridgeError("CAPTCHA_REQUIRED", "Google Flow presented an interactive reCAPTCHA challenge during an image batch. Solve it in the Flow tab and inspect Flow before running again.", false);
                }
                continue;
              }
              if (!wantVideo) {
                const current = await readMediaIds() ?? [];
                const newIds = current.filter((id) => !beforeImageBaselineSet.has(id.toLowerCase()));
                const inputExcludeSet = new Set(inputMediaIds.map((id) => id.toLowerCase()));
                const shouldPollImageRpc = newIds.length > 0 || capturedMediaIds.length > 0 || responseHintIds.length > 0 || waitTick % 4 === 0;
                const rpcIndex = shouldPollImageRpc ? await fetchProjectMediaIndex() : [];
                const rpcImages = rpcIndex.filter((entry) => entry.mediaType === "IMAGE");
                if (rpcImages.length > 0) {
                  const byId = new Map(rpcImages.map((entry) => [entry.mediaId.toLowerCase(), entry]));
                  const rpcCandidateIds = [];
                  const seenRpcLower = /* @__PURE__ */ new Set();
                  const pushRpcCandidate = (id) => {
                    const low = id.toLowerCase();
                    if (!low || seenRpcLower.has(low) || beforeImageBaselineSet.has(low) || inputExcludeSet.has(low)) return;
                    seenRpcLower.add(low);
                    rpcCandidateIds.push(id);
                  };
                  for (const id of [...capturedMediaIds, ...responseHintIds]) pushRpcCandidate(id);
                  for (const id of newIds.slice(0, 6)) pushRpcCandidate(id);
                  for (const entry of rpcImages) pushRpcCandidate(entry.mediaId);
                  const rpcCandidates = [];
                  for (const candidateId of rpcCandidateIds) {
                    if (await isMediaIdClaimed(payload.projectId, candidateId, "IMAGE")) continue;
                    const entry = byId.get(candidateId.toLowerCase());
                    if (!entry?.prompt) continue;
                    rpcCandidates.push({
                      mediaId: entry.mediaId,
                      editorPrompt: entry.prompt,
                      matchedPrompt: exactEditorPromptMatches(entry.prompt, normalizedPrompt)
                    });
                  }
                  const fastAttributedId = selectAttributedImageMediaId({ candidates: rpcCandidates, expectedPrompt: normalizedPrompt });
                  if (fastAttributedId) {
                    const fastEntry = byId.get(fastAttributedId.toLowerCase());
                    const readiness = await confirmImageReady(fastAttributedId, fastEntry);
                    if (readiness.ready) {
                      submitTrace.push(`fast-img-rpc:${readiness.reason}`);
                      await markMediaIdClaimed(payload.projectId, fastAttributedId, "IMAGE");
                      emitGenerateProgress(requestId, fastAttributedId);
                      const fastPreviewUrl = readiness.previewUrl || fastEntry?.previewUrl;
                      const fastIsBare403 = Boolean(
                        fastPreviewUrl && fastPreviewUrl.startsWith("https://flow-content.google/image/") && !fastPreviewUrl.includes("?")
                      );
                      const domPreviewUrl = !fastPreviewUrl || fastIsBare403 ? await resolveRedirectSafe(fastAttributedId, "IMAGE", payload.projectId) : "";
                      const previewUrl = pickBestFlowImagePreviewUrl(readiness.previewUrl, domPreviewUrl, fastPreviewUrl) || domPreviewUrl || fastPreviewUrl || "";
                      return completeGenerate(requestId, { mediaId: fastAttributedId, type: "IMAGE", projectId: payload.projectId, previewUrl, completedViaUi: true }, payload.projectId);
                    }
                    if (waitTick % 3 === 0) {
                      submitTrace.push(`w${Math.round(elapsed / 1e3)}s:img-pending:${readiness.reason}`);
                    }
                    if (elapsed >= captchaGraceMs && await detectInteractiveCaptcha()) {
                      throw bridgeError(
                        "CAPTCHA_REQUIRED",
                        "Google Flow presented an interactive reCAPTCHA challenge for this generation. Solve it in the Flow tab, then run the workflow again.",
                        true
                      );
                    }
                    continue;
                  }
                }
                const candidatesToInspect = newIds.slice(0, 6);
                if (candidatesToInspect.length > 0) {
                  const candidates = [];
                  for (const candidateId of candidatesToInspect) {
                    if (await isMediaIdClaimed(payload.projectId, candidateId, "IMAGE")) {
                      continue;
                    }
                    const text = await readImagePromptText(candidateId);
                    const matchedPrompt = exactEditorPromptMatches(text, normalizedPrompt);
                    candidates.push({ mediaId: candidateId, editorPrompt: text, matchedPrompt });
                  }
                  let attributedId = selectAttributedImageMediaId({ candidates, expectedPrompt: normalizedPrompt });
                  if (!attributedId && candidates.length === 1 && /FlowGraph credit matrix/i.test(prompt)) {
                    attributedId = candidates[0]?.mediaId;
                  }
                  if (attributedId) {
                    const matchedRpcEntry = rpcImages.find((entry) => entry.mediaId.toLowerCase() === attributedId.toLowerCase());
                    const readiness = await confirmImageReady(attributedId, matchedRpcEntry);
                    if (readiness.ready) {
                      await markMediaIdClaimed(payload.projectId, attributedId, "IMAGE");
                      emitGenerateProgress(requestId, attributedId);
                      const previewUrl = readiness.previewUrl || await resolveRedirectSafe(attributedId, "IMAGE", payload.projectId) || matchedRpcEntry?.previewUrl || "";
                      return completeGenerate(requestId, { mediaId: attributedId, type: "IMAGE", projectId: payload.projectId, previewUrl, completedViaUi: true }, payload.projectId);
                    }
                    if (waitTick % 3 === 0) {
                      submitTrace.push(`w${Math.round(elapsed / 1e3)}s:img-dom-pending:${readiness.reason}`);
                    }
                  }
                }
                if (waitTick % 5 === 0) {
                  submitTrace.push(
                    `w${Math.round(elapsed / 1e3)}s:img ids=${current.length} new=${newIds.length} rpc=${rpcImages.length} hints=${responseHintIds.length}`
                  );
                }
                if (elapsed >= captchaGraceMs && await detectInteractiveCaptcha()) {
                  throw bridgeError(
                    "CAPTCHA_REQUIRED",
                    "Google Flow presented an interactive reCAPTCHA challenge for this generation. Solve it in the Flow tab, then run the workflow again.",
                    true
                  );
                }
                continue;
              }
              const sceneClipId = payload.kind === "extend" ? await evalOnPage(`(() => {
          const isSceneOrEdit = location.pathname.includes('/scene/') || location.pathname.includes('/edit/');
          if (!isSceneOrEdit) return null;
          const expected = ${JSON.stringify(normalizedPrompt.slice(0, 48).toLowerCase())};
          if (!expected) return null;
          // SceneBuilder Extend leaves the prompt in the composer after submit;
          // only count the prompt once Flow renders it in history/timeline UI.
          const historyText = [...document.querySelectorAll('flow-editor-history-panel, flow-expandable-prompt, .prompt-text')]
            .filter((el) => !el.closest('flow-edit-video-prompt-box, [contenteditable="true"]'))
            .map((el) => (el.textContent || ''))
            .join(' ')
            .replace(/\\s+/g, ' ')
            .toLowerCase();
          if (!historyText.includes(expected)) return null;
          const ids = [];
          for (const entry of performance.getEntriesByType('resource')) {
            const match = String(entry.name).match(/\\/video\\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
            if (match) ids.push(match[1].toLowerCase());
          }
          const fresh = [...new Set(ids)];
          return fresh.length ? fresh[fresh.length - 1] : null;
        })()`) : null;
              if (sceneClipId && isPostSubmitClipId(sceneClipId, beforeVideoBaselineIds) && !await isVideoIdClaimed(payload.projectId, sceneClipId)) {
                submitTrace.push("scene-clip");
                await markVideoIdClaimed(payload.projectId, sceneClipId);
                emitGenerateProgress(requestId, sceneClipId);
                return completeGenerate(requestId, {
                  mediaId: sceneClipId,
                  type: "VIDEO",
                  projectId: payload.projectId,
                  completedViaUi: true
                }, payload.projectId);
              }
              const tokens = pipelined ? await readVideoPosterTokensViaScripting() : await readVideoPosterTokens() ?? [];
              const inspectProjectMediaRpc = async () => {
                const { rawPayload, entries: rpcIndex } = await fetchProjectMediaSnapshot();
                if (rpcIndex.length === 0) return { rpcOk: false, hasFreshUnclaimedVideo: false, hasUnresolvedRpcVideo: false };
                const videoById = new Map(
                  rpcIndex.filter((entry) => entry.mediaType === "VIDEO").map((entry) => [entry.mediaId.toLowerCase(), entry])
                );
                const confirmVideoReady = async (candidate) => {
                  if (!candidate.thumbnailUrl) return false;
                  return isVideoMediaReadyViaAs29s(candidate.mediaId);
                };
                let identifiedPendingVideo = false;
                if (responseHintIds.length > 0 && rawPayload !== void 0) {
                  const workflowMatches = [];
                  const seenWorkflowAssetIds = /* @__PURE__ */ new Set();
                  for (const hint of responseHintIds) {
                    const resolved = findFlowVideoAssetId(rawPayload, hint)?.toLowerCase() ?? hint.toLowerCase();
                    if (!resolved || seenWorkflowAssetIds.has(resolved)) continue;
                    const entry = videoById.get(resolved);
                    if (!entry) continue;
                    if (!isPostSubmitClipId(entry.mediaId, beforeVideoBaselineIds)) continue;
                    if (await isVideoIdClaimed(payload.projectId, entry.mediaId)) continue;
                    if (disprovedMediaIds.has(entry.mediaId.toLowerCase())) continue;
                    if (extendForwardRun && (!entry.prompt || !exactEditorPromptMatches(entry.prompt, normalizedPrompt))) continue;
                    seenWorkflowAssetIds.add(resolved);
                    workflowMatches.push(entry);
                  }
                  if (workflowMatches.length === 1) {
                    if (await confirmVideoReady(workflowMatches[0])) {
                      rpcSkippedPosterTokens.clear();
                      return {
                        rpcOk: true,
                        hasFreshUnclaimedVideo: true,
                        hasUnresolvedRpcVideo: false,
                        matchedEntry: workflowMatches[0],
                        matchSource: "workflow-rpc"
                      };
                    }
                    identifiedPendingVideo = true;
                  }
                }
                const freshUnclaimedVideos = [];
                const promptMatches = [];
                for (const entry of rpcIndex) {
                  if (entry.mediaType !== "VIDEO") continue;
                  if (!isPostSubmitClipId(entry.mediaId, beforeVideoBaselineIds)) continue;
                  if (await isVideoIdClaimed(payload.projectId, entry.mediaId)) continue;
                  if (disprovedMediaIds.has(entry.mediaId.toLowerCase())) continue;
                  freshUnclaimedVideos.push(entry);
                  if (entry.prompt && exactEditorPromptMatches(entry.prompt, normalizedPrompt)) {
                    promptMatches.push(entry);
                  }
                }
                if (promptMatches.length === 1) {
                  if (await confirmVideoReady(promptMatches[0])) {
                    rpcSkippedPosterTokens.clear();
                    return {
                      rpcOk: true,
                      hasFreshUnclaimedVideo: true,
                      hasUnresolvedRpcVideo: false,
                      matchedEntry: promptMatches[0],
                      matchSource: "prompt-rpc"
                    };
                  }
                  identifiedPendingVideo = true;
                }
                const hasUnresolvedRpcVideo = !identifiedPendingVideo && freshUnclaimedVideos.some((entry) => Boolean(entry.thumbnailUrl) && (!entry.prompt || entry.prompt.length < 20));
                if (hasUnresolvedRpcVideo) rpcSkippedPosterTokens.clear();
                return {
                  rpcOk: true,
                  hasFreshUnclaimedVideo: freshUnclaimedVideos.length > 0,
                  hasUnresolvedRpcVideo,
                  matchedEntry: void 0,
                  matchSource: void 0
                };
              };
              const tryFastPipelinedVideoRpc = async () => {
                const rpcProbe = await inspectProjectMediaRpc();
                if (rpcProbe.matchedEntry) {
                  const matchedRpc = rpcProbe.matchedEntry;
                  submitTrace.push(rpcProbe.matchSource === "workflow-rpc" ? "fast-vid-workflow-rpc" : pipelined ? "fast-vid-rpc-pipelined" : "fast-vid-rpc");
                  await markVideoIdClaimed(payload.projectId, matchedRpc.mediaId);
                  emitGenerateProgress(requestId, matchedRpc.mediaId);
                  return completeGenerate(requestId, {
                    mediaId: matchedRpc.mediaId,
                    type: "VIDEO",
                    projectId: payload.projectId,
                    completedViaUi: true
                  }, payload.projectId);
                }
                return void 0;
              };
              if (pipelined && waitTick % 3 === 0) {
                const periodicMatch = await tryFastPipelinedVideoRpc();
                if (periodicMatch) return periodicMatch;
              } else if (!pipelined && waitTick % 3 === 0) {
                const periodicOnEditor = String(await evalOnPage("location.pathname") ?? "").includes("/edit/");
                if (!periodicOnEditor) {
                  const periodicMatch = await tryFastPipelinedVideoRpc();
                  if (periodicMatch) return periodicMatch;
                }
              }
              const verdict = decideVideoTileArrival(
                { tokens: beforeVidTokens },
                { tokens },
                VIDEO_TILE_MAX_CANDIDATES
              );
              verdict.candidates = verdict.candidates.filter((idx) => {
                const tok = tokens[idx];
                return !tok || !openedDisprovedPosterTokens.has(tok) && !rpcSkippedPosterTokens.has(tok);
              });
              if (verdict.candidates.length === 0) verdict.appeared = false;
              if (!verdict.appeared) {
                if (waitTick % 8 === 0) {
                  submitTrace.push(
                    `w${Math.round(elapsed / 1e3)}s:vt${tokens.length}${verdict.rotated ? `:rot${verdict.unknownIndexes.length}` : ""}:${pipelined ? "pipelined" : await composerDiag() ?? "noeval"}`
                  );
                }
                if (elapsed >= captchaGraceMs && !pipelined && await detectInteractiveCaptcha()) {
                  throw bridgeError(
                    "CAPTCHA_REQUIRED",
                    "Google Flow presented an interactive reCAPTCHA challenge for this generation. Solve it in the Flow tab, then run the workflow again.",
                    true
                  );
                }
                continue;
              }
              submitTrace.push(
                `w${Math.round(elapsed / 1e3)}s:vt${tokens.length}:${verdict.grew ? "new" : "repl"}`
              );
              if (pipelined) {
                const rpcProbe = await inspectProjectMediaRpc();
                if (rpcProbe.matchedEntry) {
                  const matchedRpc = rpcProbe.matchedEntry;
                  submitTrace.push(rpcProbe.matchSource === "workflow-rpc" ? "fast-vid-workflow-rpc" : "fast-vid-rpc-pipelined");
                  await markVideoIdClaimed(payload.projectId, matchedRpc.mediaId);
                  emitGenerateProgress(requestId, matchedRpc.mediaId);
                  return completeGenerate(requestId, {
                    mediaId: matchedRpc.mediaId,
                    type: "VIDEO",
                    projectId: payload.projectId,
                    completedViaUi: true
                  }, payload.projectId);
                }
                if (rpcProbe.rpcOk && !rpcProbe.hasUnresolvedRpcVideo) {
                  for (const tok of tokens) {
                    if (tok) rpcSkippedPosterTokens.add(tok);
                  }
                  submitTrace.push("rpc-no-new-video");
                  continue;
                }
              }
              if (elapsed - lastAttributionMs < VIDEO_TILE_RECOVERY_STEP_MS) continue;
              lastAttributionMs = elapsed;
              if (pipelined) {
                await lease.acquire();
                const currentTab = await chrome.tabs.get(tabId);
                if (projectIdFromUrl(currentTab.url || "") !== payload.projectId) {
                  throw bridgeError("PROJECT_MISMATCH", "Flow project changed while video was rendering.", false);
                }
                await ensureFlowProjectComposerReady(currentTab, payload.projectId);
                let attachedHere = false;
                try {
                  const attrSession = await acquireFlowDebuggerSession(target);
                  attachedHere = attrSession.owned;
                  debuggerOwned = attrSession.owned;
                  attached = true;
                  if (!attrSession.reused) await ensureInputReachable(target);
                } catch {
                  if (attachedHere) await releaseFlowDebuggerSession(target, true);
                  debuggerOwned = false;
                  attached = false;
                  lease.yield();
                  submitTrace.push("attach-busy-retry");
                  continue;
                }
              }
              try {
                let matched;
                const onEditor = String(await evalOnPage("location.pathname") ?? "").includes("/edit/");
                const idPool = onEditor ? [] : capturedMediaIds.length > 0 ? capturedMediaIds : responseHintIds;
                const freshIds = idPool.filter((id) => isPostSubmitClipId(id, beforeIds));
                const freshUnclaimed = !onEditor && freshIds.length === 1 && !await isVideoIdClaimed(payload.projectId, freshIds[0]) ? freshIds : [];
                const responseId = freshUnclaimed.length === 1 ? freshUnclaimed[0] : void 0;
                if (responseId) {
                  if (capturedMediaIds.length > 0) {
                    matched = { mediaId: responseId, editorPrompt: "" };
                    submitTrace.push("resp-id");
                  } else {
                    submitTrace.push(`resp-hint-verify:${responseId.slice(0, 8)}`);
                  }
                } else if (!onEditor && freshIds.length !== 1) {
                  submitTrace.push(`no-open:${freshIds.length}`);
                }
                if (!matched && !onEditor && !pipelined && observedAsbToMediaId.size > 0 && verdict.candidates.length > 0) {
                  const tileFps = await evalOnPage(`((indices) => {
            const tiles = [...document.querySelectorAll('flow-video-tile')];
            const re = /\\/asb\\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/;
            return indices.map((index) => {
              const img = tiles[index]?.querySelector('img');
              const src = img?.currentSrc || img?.getAttribute('src') || '';
              return { index, fp: src.match(re)?.[1] || '' };
            }).filter((x) => x.fp);
          })(${JSON.stringify(verdict.candidates)})`).catch(() => []);
                  for (const { fp } of tileFps ?? []) {
                    const mapped = observedAsbToMediaId.get(fp);
                    if (!mapped || mapped === "__ambiguous__") continue;
                    const mappedLower = mapped.toLowerCase();
                    if (disprovedMediaIds.has(mappedLower)) continue;
                    if (!isPostSubmitClipId(mapped, beforeIds)) continue;
                    if (beforeRpcVideoIds.length > 0 && !isPostSubmitClipId(mapped, beforeRpcVideoIds)) continue;
                    if (responseHintIds.length > 0 && !responseHintIds.includes(mappedLower)) continue;
                    if (await isVideoIdClaimed(payload.projectId, mapped)) continue;
                    matched = { mediaId: mapped, editorPrompt: "" };
                    submitTrace.push("fast-asb-id");
                    break;
                  }
                }
                if (!matched && !onEditor) {
                  const rpcProbe = await inspectProjectMediaRpc();
                  if (rpcProbe.matchedEntry) {
                    matched = { mediaId: rpcProbe.matchedEntry.mediaId, editorPrompt: rpcProbe.matchedEntry.prompt };
                    submitTrace.push(rpcProbe.matchSource === "workflow-rpc" ? "fast-vid-workflow-rpc" : "fast-vid-rpc");
                  } else if (rpcProbe.rpcOk && !rpcProbe.hasUnresolvedRpcVideo) {
                    for (const tok of tokens) {
                      if (tok) rpcSkippedPosterTokens.add(tok);
                    }
                    submitTrace.push("rpc-no-new-video-skip-open");
                    continue;
                  }
                }
                let everyCandidateDisproved = !matched && onEditor && verdict.grew && verdict.candidates.length > 0;
                let clickedCandidateInPass = false;
                for (const index of matched ? [] : verdict.candidates) {
                  const opened = await openVideoTileAndGetId({ index }, (editorPrompt) => exactEditorPromptMatches(editorPrompt, normalizedPrompt));
                  if (!opened) {
                    everyCandidateDisproved = false;
                    submitTrace.push(`v${index}:noeditor`);
                    continue;
                  }
                  clickedCandidateInPass = true;
                  const openedIdLower = opened.mediaId.toLowerCase();
                  if (responseHintIds.includes(openedIdLower)) submitTrace.push(`v${index}:resp-hint-match`);
                  if (!isPostSubmitClipId(opened.mediaId, beforeIds)) {
                    disprovedMediaIds.add(openedIdLower);
                    if (tokens[index]) openedDisprovedPosterTokens.add(tokens[index]);
                    submitTrace.push(`v${index}:pre-submit`);
                    if ((await evalOnPage("location.href"))?.includes("/edit/")) {
                      await debuggerSendCommand(target, "Page.navigate", { url: galleryUrl }).catch(() => {
                      });
                      await waitWhileNotAborted(3e3, requestId);
                    }
                    everyCandidateDisproved = false;
                    continue;
                  }
                  if (beforeRpcVideoIds.length > 0 && !isPostSubmitClipId(opened.mediaId, beforeRpcVideoIds)) {
                    disprovedMediaIds.add(openedIdLower);
                    if (tokens[index]) openedDisprovedPosterTokens.add(tokens[index]);
                    submitTrace.push(`v${index}:pre-submit-rpc`);
                    if ((await evalOnPage("location.href"))?.includes("/edit/")) {
                      await debuggerSendCommand(target, "Page.navigate", { url: galleryUrl }).catch(() => {
                      });
                      await waitWhileNotAborted(3e3, requestId);
                    }
                    everyCandidateDisproved = false;
                    continue;
                  }
                  if (await isVideoIdClaimed(payload.projectId, opened.mediaId)) {
                    disprovedMediaIds.add(openedIdLower);
                    if (tokens[index]) openedDisprovedPosterTokens.add(tokens[index]);
                    if ((await evalOnPage("location.href"))?.includes("/edit/")) {
                      await debuggerSendCommand(target, "Page.navigate", { url: galleryUrl }).catch(() => {
                      });
                      await waitWhileNotAborted(3e3, requestId);
                    }
                    everyCandidateDisproved = false;
                    continue;
                  }
                  if (!exactEditorPromptMatches(opened.editorPrompt, normalizedPrompt)) {
                    if (!opened.editorPrompt) everyCandidateDisproved = false;
                    else disprovedMediaIds.add(openedIdLower);
                    if (tokens[index]) openedDisprovedPosterTokens.add(tokens[index]);
                    submitTrace.push(`v${index}:mismatch:${opened.editorPrompt.slice(0, 24)}`);
                    continue;
                  }
                  matched = opened;
                  break;
                }
                if (!matched && everyCandidateDisproved && !pipelined) {
                  throw bridgeError(
                    "MEDIA_FAILED",
                    `New video tile(s) appeared on Flow but none had an editor prompt matching this node, so the pipeline cannot claim them. Trace ${submitTrace.slice(-6).join(" | ")}`,
                    true
                  );
                }
                if (!matched) {
                  if (clickedCandidateInPass) {
                    const afterReloadTokens = await readVideoPosterTokens() ?? [];
                    for (const tok of afterReloadTokens) {
                      if (tok) openedDisprovedPosterTokens.add(tok);
                    }
                  }
                  continue;
                }
                const previewUrl = await evalOnPage(`(() => {
          const rawPath = location.pathname;
          const projIdx = rawPath.indexOf('/project/');
          const normalizedPath = rawPath.startsWith('/u/') && projIdx > 3 && [...rawPath.slice(3, projIdx)].every((c) => c >= '0' && c <= '9')
            ? rawPath.slice(projIdx)
            : rawPath;
          if (normalizedPath !== ${JSON.stringify(`/project/${payload.projectId}/edit/${matched.mediaId}`)}) return undefined;
          const videos = [...document.querySelectorAll('video')];
          if (videos.length !== 1) return undefined;
          const video = videos[0];
          if (video.error || video.readyState < 2 || !video.currentSrc) return undefined;
          try {
            const url = new URL(video.currentSrc);
            return url.protocol === 'https:' && url.hostname === 'flow-content.google' && url.pathname.startsWith('/video/')
              ? video.currentSrc : undefined;
          } catch { return undefined; }
        })()`);
                submitTrace.push(previewUrl ? "matched-video-preview-ready" : "matched-video-preview-deferred");
                console.info("[FlowGraph][MEDIA_ATTRIBUTION]", JSON.stringify({
                  requestId,
                  projectId: payload.projectId,
                  mediaId: matched.mediaId,
                  mediaType: "VIDEO",
                  completedViaUi: true,
                  previewReady: Boolean(previewUrl),
                  providerResponseMediaHints: responseHintIds.length,
                  providerDirectMediaIds: capturedMediaIds.length,
                  networkErrorCode: flowNetworkErrorCode ?? null,
                  networkTrace: submitTrace.filter((part) => /^(?:rpc:|neterr:|resphint|resp\d|resp-hint|matched-video-)/.test(part)).slice(-20),
                  elapsedMs: Date.now() - submitStartedAt
                }));
                await markVideoIdClaimed(payload.projectId, matched.mediaId);
                emitGenerateProgress(requestId, matched.mediaId);
                return completeGenerate(requestId, { mediaId: matched.mediaId, type: "VIDEO", projectId: payload.projectId, previewUrl, completedViaUi: true }, payload.projectId);
              } finally {
                if (pipelined) {
                  if (attached || debuggerOwned) await releaseFlowDebuggerSession(target, debuggerOwned);
                  debuggerOwned = false;
                  attached = false;
                  lease.yield();
                }
              }
            }
            if (collection && !wantVideo) {
              const done = await collectionTick(true);
              if (done) return done;
            }
            const timeoutDiag = attached ? await composerDiag() : await composerDiagViaScripting();
            throw bridgeError(
              "TIMEOUT",
              `Timed out waiting for generated media to appear on Flow page via CDP. Trace ${submitTrace.join(" | ")} | ${timeoutDiag}`,
              true
            );
          } finally {
            chrome.debugger.onEvent.removeListener(onGenerateNetwork);
            if (activeGenerateNetworkListener === onGenerateNetwork) activeGenerateNetworkListener = void 0;
          }
        } finally {
          if (attached || debuggerOwned) {
            await releaseFlowDebuggerSession(target, debuggerOwned);
            debuggerOwned = false;
            attached = false;
          }
        }
      } finally {
        if (attached || debuggerOwned) {
          await releaseFlowDebuggerSession(target, debuggerOwned);
          debuggerOwned = false;
          attached = false;
        }
      }
    }
    throwIfGenerationAborted(requestId);
    if (shouldFailClosedWhenDebuggerUnavailable(attached)) {
      throw bridgeError(
        "UI_NOT_READY",
        `Chrome debugger is unavailable; generation aborted without a Generate click${attachFailure ? `: ${attachFailure}` : ""}.`,
        false
      );
    }
    throw bridgeError(
      "UI_NOT_READY",
      "Chrome debugger is unavailable; generation aborted without a Generate click.",
      false
    );
  }
  async function handleMediaStatus(payload) {
    if (payload.playbackRecovery) {
      const tab = await findFlowTab(payload.projectId);
      if (tab?.id === void 0) return { status: "FAILED" };
      const tabPath = (() => {
        try {
          return new URL(tab.url || "").pathname;
        } catch {
          return "";
        }
      })();
      const exactProjectActive = tabPath.split("/").includes(payload.projectId);
      if (!/^[0-9a-f-]{36}$/i.test(payload.mediaId) || !exactProjectActive) {
        return {
          status: "FAILED",
          errorMessage: "Playback recovery requires the exact provider video in its active Flow project."
        };
      }
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        world: "MAIN",
        args: [payload.mediaId, payload.projectId],
        func: (id, projectId) => {
          if (!/^[0-9a-f-]{36}$/i.test(id) || !location.pathname.split("/").includes(projectId)) return null;
          const exactTile = document.querySelector(`[data-media-id="${id}"]`);
          const candidates = exactTile ? Array.from(exactTile.querySelectorAll("video")) : location.pathname.endsWith(`/edit/${id}`) ? Array.from(document.querySelectorAll("video")) : [];
          if (candidates.length !== 1) return null;
          const video = candidates[0];
          if (video.error || video.readyState < 2 || !video.currentSrc) return null;
          return video.currentSrc;
        }
      });
      const passiveUrl = results[0]?.result;
      if (typeof passiveUrl === "string" && passiveUrl) {
        return {
          status: "SUCCESSFUL",
          media: { mediaId: payload.mediaId, projectId: payload.projectId, type: "VIDEO", previewUrl: passiveUrl }
        };
      }
      if (payload.playbackRefresh !== true) {
        const batchSource = await flowBatch.pollFlowBatchMediaStatus({ mediaId: payload.mediaId, projectId: payload.projectId, mediaType: "VIDEO" }, "VIDEO").catch(() => void 0);
        if (batchSource?.status === "SUCCESSFUL" && batchSource.media?.previewUrl && /^https:\/\/[^/]*(flow-content\.google|googleapis\.com|googleusercontent\.com)\//.test(batchSource.media.previewUrl)) {
          return {
            status: "SUCCESSFUL",
            media: {
              mediaId: payload.mediaId,
              projectId: payload.projectId,
              type: batchSource.media.type ?? "VIDEO",
              previewUrl: batchSource.media.previewUrl
            }
          };
        }
      }
      if (payload.playbackRefresh === true) {
        try {
          const refreshedUrl = await timeoutable(
            resolveVideoUrlViaDebugger(tab.id, tab.url, payload.mediaId, false, true, void 0, {
              priority: 1,
              deadlineMs: Date.now() + DOWNLOAD_RESOLVE_BUDGET_MS
            }),
            DOWNLOAD_RESOLVE_BUDGET_MS
          );
          if (refreshedUrl) {
            return {
              status: "SUCCESSFUL",
              media: { mediaId: payload.mediaId, projectId: payload.projectId, type: "VIDEO", previewUrl: refreshedUrl }
            };
          }
        } catch {
        }
      }
      return {
        status: "FAILED",
        errorMessage: payload.playbackRefresh ? "Could not refresh the exact video source from Flow." : "Exact video is not playable on the Flow page. Retry to refresh this exact clip."
      };
    }
    const batchStatus = await flowBatch.pollFlowBatchMediaStatus(payload, payload.mediaType);
    if (batchStatus && batchStatus.status !== "ACTIVE" && batchStatus.status !== "UNKNOWN") return batchStatus;
    if (payload.mediaType !== "IMAGE") return batchStatus ?? { status: "ACTIVE" };
    try {
      const previewUrl = await resolveMediaUrl(payload.mediaId, "IMAGE", payload.projectId);
      if (previewUrl) {
        return {
          status: "SUCCESSFUL",
          media: {
            mediaId: payload.mediaId,
            type: "IMAGE",
            projectId: payload.projectId,
            previewUrl
          }
        };
      }
    } catch {
    }
    return batchStatus ?? { status: "ACTIVE" };
  }
  async function uploadImageViaFlowTabDom(payload, ownedTarget, check = () => {
  }) {
    const releaseUi = ownedTarget ? () => {
    } : await generationUiMutex.acquire();
    let target = ownedTarget;
    let attachedHere = false;
    let interceptEnabled = false;
    let chooserListener;
    const objectGroup = `flowgraph-upload-${crypto.randomUUID()}`;
    try {
      check();
      const { uploadedImageIdentity: uploadedImageIdentity2, confirmGeneratedImageRightsDialog: confirmGeneratedImageRightsDialog2 } = await Promise.resolve().then(() => (init_flowImageUpscaleUi(), flowImageUpscaleUi_exports));
      const isTrustedGeneratedUpscale = payload.autoConfirmGeneratedImageRights === true && /^(flowgraph-upscale-[0-9a-f]{8}-[0-9a-f-]{27}|last-frame-[a-z0-9._-]+|storyboard-[a-z0-9._-]+-shot-[a-z0-9._-]+)\.(png|jpg|jpeg|webp)$/i.test(payload.fileName || "") && /^image\/(png|jpeg|webp)$/i.test(payload.mimeType || "");
      if (!target) {
        const tab = await findFlowTab(payload.projectId);
        if (tab?.id === void 0) throw bridgeError("NO_FLOW_TAB", "Open Google Flow first.", false);
        target = { tabId: tab.id };
      }
      if (!ownedTarget) try {
        await chrome.debugger.attach(target, "1.3");
        attachedHere = true;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!/already attached/i.test(message)) {
          throw bridgeError("MEDIA_FAILED", `Could not attach debugger for image upload: ${message}`, true);
        }
      }
      await debuggerSendCommand(target, "Emulation.setFocusEmulationEnabled", { enabled: true });
      await debuggerSendCommand(target, "Page.setWebLifecycleState", { state: "active" }).catch(() => void 0);
      await debuggerSendCommand(target, "Page.enable");
      await debuggerSendCommand(target, "Page.setInterceptFileChooserDialog", { enabled: true });
      interceptEnabled = true;
      const uploadTarget = target;
      const evaluate = async (expression) => {
        const result = await debuggerSendCommand(uploadTarget, "Runtime.evaluate", {
          expression,
          returnByValue: true,
          awaitPromise: true
        });
        return result?.result?.value;
      };
      const assertProject = async () => {
        check();
        const url = await evaluate("location.href");
        if (!url || !isFlowUrl(url) || projectIdFromUrl(url) !== payload.projectId) throw bridgeError("PROJECT_MISMATCH", "Flow project changed during image upload.", false);
        const consent = await evaluate(`[...document.querySelectorAll('[role="dialog"],mat-dialog-container')].some((el)=>el.getBoundingClientRect().width>0&&/(?:rights to this image|rights to use this image|quy\u1EC1n s\u1EED d\u1EE5ng h\xECnh \u1EA3nh n\xE0y)/i.test((el.textContent||'').normalize('NFC')))`);
        if (consent) {
          if (!isTrustedGeneratedUpscale) throw bridgeError(
            "USER_ACTION_REQUIRED",
            "Google Flow requires image-rights confirmation for an external or unverified image.",
            false
          );
          const accepted = await evaluate(
            `(${confirmGeneratedImageRightsDialog2.toString()})()`
          );
          if (accepted !== "confirmed") throw bridgeError(
            "USER_ACTION_REQUIRED",
            "Flow image rights dialog did not match the authorized generated-image confirmation.",
            false
          );
          const deadline = Date.now() + 5e3;
          let closed = false;
          while (Date.now() < deadline) {
            check();
            const remaining = await evaluate(`[...document.querySelectorAll('[role="dialog"],mat-dialog-container')].some(el=>el.getBoundingClientRect().width>0&&/(?:rights to this image|rights to use this image|quy\u1EC1n s\u1EED d\u1EE5ng h\xECnh \u1EA3nh n\xE0y)/i.test((el.textContent||'').normalize('NFC')))`);
            if (!remaining) {
              closed = true;
              break;
            }
            await new Promise((resolve) => setTimeout(resolve, 160));
          }
          if (!closed) throw bridgeError(
            "USER_ACTION_REQUIRED",
            "Google Flow did not close the generated-image rights dialog after the authorized click.",
            false
          );
        }
        check();
      };
      await assertProject();
      if (!ownedTarget) {
        const currentUrl = await evaluate("location.href");
        if (currentUrl && currentUrl.includes("/edit/")) {
          const clickedBack = await evaluate(`(()=>{
          const btns=[...document.querySelectorAll('flow-editor-header button')].filter((b)=>{
            const r=b.getBoundingClientRect();
            return r.width>0&&r.height>0&&!b.disabled&&b.getAttribute('aria-disabled')!=='true';
          });
          const back=btns.filter((b)=>{
            const ic=(b.querySelector('mat-icon,i,.google-symbols,.material-icons,.material-symbols-outlined')?.textContent||'').trim();
            const aria=(b.getAttribute('aria-label')||'').toLowerCase();
            return ic==='arrow_back'||/back|quay l\u1EA1i/i.test(aria);
          });
          if(back.length!==1)return false;
          back[0].click();
          return true;
        })()`).catch(() => false);
          let leftEditor = false;
          if (clickedBack) {
            const spaDeadline = Date.now() + 4e3;
            while (Date.now() < spaDeadline) {
              check();
              const u = await evaluate("location.href").catch(() => "");
              if (u && !u.includes("/edit/")) {
                leftEditor = true;
                break;
              }
              await new Promise((resolve) => setTimeout(resolve, 200));
            }
          }
          if (!leftEditor) {
            await debuggerSendCommand(target, "Page.setWebLifecycleState", { state: "active" }).catch(() => void 0);
            await debuggerSendCommand(target, "Page.navigate", { url: flowProjectUrlForTab(currentUrl, payload.projectId) });
          }
          const navDeadline = Date.now() + 45e3;
          while (Date.now() < navDeadline) {
            check();
            const u = await evaluate("location.href").catch(() => "");
            const hasMenu = await evaluate(`Boolean(!document.querySelector('flow-loading-page') && document.querySelector('button.add-menu-trigger, button[aria-label*="add media" i], button[aria-label*="tr\xECnh \u0111\u01A1n th\xEAm n\u1ED9i dung nghe nh\xECn" i]'))`).catch(() => false);
            if (u && !u.includes("/edit/") && hasMenu) break;
            await new Promise((resolve) => setTimeout(resolve, 300));
          }
          await debuggerSendCommand(target, "Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => void 0);
          await debuggerSendCommand(target, "Page.setWebLifecycleState", { state: "active" }).catch(() => void 0);
          await debuggerSendCommand(target, "Page.setInterceptFileChooserDialog", { enabled: true });
        }
        const hadOverlay = await evaluate(`(()=>{const hasPopover=Boolean(document.querySelector('.cdk-overlay-container [role="menu"], .mat-mdc-menu-panel'))||[...document.querySelectorAll('.cdk-overlay-container [role="dialog"]')].some((d)=>!/(?:rights to this image|rights to use this image|quy\u1EC1n s\u1EED d\u1EE5ng h\xECnh \u1EA3nh n\xE0y)/i.test((d.textContent||'').normalize('NFC')));if(hasPopover){document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));}return Boolean(hasPopover||document.querySelector('.cdk-overlay-container .mat-menu-panel-exit-animation'));})()`).catch(() => false);
        if (hadOverlay) {
          const clearDeadline = Date.now() + 1200;
          while (Date.now() < clearDeadline) {
            check();
            const stillMounted = await evaluate(`Boolean(document.querySelector('.cdk-overlay-container [role="menu"], .cdk-overlay-container .mat-mdc-menu-panel, .cdk-overlay-container .mat-menu-panel-exit-animation'))`).catch(() => false);
            if (!stillMounted) break;
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
        }
      }
      const baseFileName = (payload.fileName || "upload.png").replace(/[^a-zA-Z0-9._-]/g, "_");
      const ext = payload.mimeType === "image/jpeg" ? ".jpg" : payload.mimeType === "image/webp" ? ".webp" : payload.mimeType === "image/gif" ? ".gif" : ".png";
      const safeFileName = /\.(png|jpe?g|webp|gif)$/i.test(baseFileName) ? baseFileName : `${baseFileName}${ext}`;
      const fileName = `flowgraph-${crypto.randomUUID()}-${safeFileName}`;
      const waitForUpload = async (read, accept, timeoutMs) => {
        const deadline = Date.now() + timeoutMs;
        while (Date.now() <= deadline) {
          await assertProject();
          const value = await read();
          check();
          if (accept(value)) return value;
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        return void 0;
      };
      const beforeIds = await evaluate(`[...new Set([...document.querySelectorAll('img[src*="/image/"], img[data-media-id], [data-media-id], a[href*="/edit/"]')].map((el)=>((el.getAttribute('src')||el.getAttribute('href')||'').match(/\\/(?:image|edit)\\/([0-9a-f-]{36})/i)||[])[1]||el.getAttribute('data-media-id')||'').filter((id)=>/^[0-9a-f-]{36}$/i.test(id)))]`);
      const opened = await waitForUpload(() => evaluate(`(()=>{const ready=(x)=>x.getBoundingClientRect().width>0&&!x.disabled&&x.getAttribute('aria-disabled')!=='true';const all=[...document.querySelectorAll('button')];const mediaMenus=all.filter((x)=>/add media|tr\xECnh \u0111\u01A1n th\xEAm n\u1ED9i dung nghe nh\xECn/i.test(x.getAttribute('aria-label')||'')&&ready(x));const buttons=mediaMenus.length>0?mediaMenus:all.filter((x)=>x.matches('.add-menu-trigger')&&ready(x));if(buttons.length!==1)return false;buttons[0].click();return true})()`), Boolean, 45e3);
      if (!opened) throw bridgeError("UI_NOT_READY", "Could not open Flow add-media menu.", true);
      const uploadPointExpression = `(()=>{
      const buttons=[...document.querySelectorAll('.cdk-overlay-container button')].filter((b)=>{
        const r=b.getBoundingClientRect(),s=getComputedStyle(b);
        const label=(b.innerText||'').normalize('NFC').replace(/\\s+/g,' ').trim();
        return !b.closest?.('.mat-menu-panel-exit-animation')&&b.getAttribute('role')!=='tab'&&!/t\u1EC7p t\u1EA3i l\xEAn|uploaded|assets|library/i.test(label)&&/t\u1EA3i l\xEAn|upload/i.test(label)&&!b.disabled&&!b.matches(':disabled')&&b.getAttribute('aria-disabled')!=='true'&&!b.hidden&&r.width>0&&r.height>0&&s.display!=='none'&&s.visibility==='visible'&&s.opacity!=='0';
      });
      if(buttons.length!==1)return null;
      const button=buttons[0],r=button.getBoundingClientRect();
      // Prefer the right side: Flow's add-media tooltip can cover the center.
      for(const xf of [.85,.75,.65,.5,.35,.2])for(const yf of [.25,.5,.75]){
        const x=r.left+r.width*xf,y=r.top+r.height*yf,hit=document.elementFromPoint(x,y);
        if(!hit||(hit!==button&&!button.contains(hit)))continue;
        if(hit.closest('.mdc-tooltip,[role="tooltip"],.cdk-overlay-backdrop'))continue;
        return{x,y};
      }
      return null;
    })()`;
      const readUploadPoint = () => evaluate(uploadPointExpression);
      const tree = await debuggerSendCommand(target, "Page.getFrameTree");
      const frameId = tree?.frameTree?.frame?.id;
      if (!frameId) throw bridgeError("UI_NOT_READY", "Upload chooser frame was unavailable.", false);
      const choosers = [];
      let invalidChooser = false;
      let unexpectedChooser = false;
      let armed = false;
      chooserListener = (source, method, params) => {
        if (source.tabId !== uploadTarget.tabId || method !== "Page.fileChooserOpened") return;
        if (!armed) {
          unexpectedChooser = true;
          return;
        }
        const event = params;
        if (event?.frameId !== frameId || !event.backendNodeId || !["selectSingle", "selectMultiple"].includes(event.mode || "")) {
          invalidChooser = true;
          return;
        }
        choosers.push(event.backendNodeId);
      };
      chrome.debugger.onEvent.addListener(chooserListener);
      await assertProject();
      const sameUploadPoint = (a, b) => Boolean(
        a && b && Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(b.x) && Number.isFinite(b.y) && Math.abs(a.x - b.x) <= 0.5 && Math.abs(a.y - b.y) <= 0.5
      );
      let previousUploadPoint;
      const uploadPoint = await waitForUpload(
        readUploadPoint,
        (value) => {
          const stable = sameUploadPoint(previousUploadPoint, value);
          previousUploadPoint = value;
          return stable;
        },
        5e3
      );
      if (!uploadPoint) throw bridgeError("UI_NOT_READY", "Flow upload action was not available.", true);
      await assertProject();
      const finalUploadPoint = await readUploadPoint();
      if (!finalUploadPoint || !sameUploadPoint(uploadPoint, finalUploadPoint)) {
        throw bridgeError("UI_NOT_READY", "Flow upload action moved before submission.", true);
      }
      await assertProject();
      check();
      if (unexpectedChooser) throw bridgeError("UI_NOT_READY", "Unexpected upload chooser before trusted click.", false);
      armed = true;
      try {
        await cdpClickAt(target, finalUploadPoint.x, finalUploadPoint.y);
        await waitForUpload(async () => invalidChooser || choosers.length > 0, Boolean, 3500);
      } finally {
        armed = false;
      }
      await assertProject();
      if (!unexpectedChooser && !invalidChooser && choosers.length === 0) {
        const exactUploadBtnFilter = `const buttons=[...document.querySelectorAll('.cdk-overlay-container button')].filter((b)=>{
        const r=b.getBoundingClientRect(),s=getComputedStyle(b);
        const label=(b.innerText||'').normalize('NFC').replace(/\\s+/g,' ').trim();
        return !b.closest?.('.mat-menu-panel-exit-animation')&&b.getAttribute('role')!=='tab'&&!/t\u1EC7p t\u1EA3i l\xEAn|uploaded|assets|library/i.test(label)&&/t\u1EA3i l\xEAn|upload/i.test(label)&&!b.disabled&&!b.matches(':disabled')&&b.getAttribute('aria-disabled')!=='true'&&!b.hidden&&r.width>0&&r.height>0&&s.display!=='none'&&s.visibility==='visible'&&s.opacity!=='0';
      });`;
        const hasExactUploadBtn = await evaluate(`(()=>{${exactUploadBtnFilter}return buttons.length===1;})()`).catch(() => false);
        if (!hasExactUploadBtn) {
          const reopened = await evaluate(`(()=>{const ready=(x)=>x.getBoundingClientRect().width>0&&!x.disabled&&x.getAttribute('aria-disabled')!=='true';const all=[...document.querySelectorAll('button')];const mediaMenus=all.filter((x)=>/add media|tr\xECnh \u0111\u01A1n th\xEAm n\u1ED9i dung nghe nh\xECn/i.test(x.getAttribute('aria-label')||'')&&ready(x));const buttons=mediaMenus.length>0?mediaMenus:all.filter((x)=>x.matches('.add-menu-trigger')&&ready(x));if(buttons.length!==1)return false;buttons[0].click();return true})()`).catch(() => false);
          if (reopened) {
            await waitForUpload(() => evaluate(`(()=>{${exactUploadBtnFilter}return buttons.length===1;})()`), Boolean, 3e3);
          }
        }
        await assertProject();
        check();
        if (!unexpectedChooser && !invalidChooser && choosers.length === 0) {
          armed = true;
          try {
            const ugRes = await debuggerSendCommand(uploadTarget, "Runtime.evaluate", {
              expression: `(()=>{${exactUploadBtnFilter}if(buttons.length!==1)return false;buttons[0].click();return true;})()`,
              returnByValue: true,
              awaitPromise: true,
              userGesture: true
            });
            if (ugRes?.result?.value) {
              await waitForUpload(async () => invalidChooser || choosers.length > 0, Boolean, 3500);
            }
          } finally {
            armed = false;
          }
          await assertProject();
        }
      }
      if (unexpectedChooser || invalidChooser || choosers.length !== 1) {
        throw bridgeError(
          "UI_NOT_READY",
          `Exact upload chooser was missing or ambiguous (count=${choosers.length}, unexpected=${unexpectedChooser ? 1 : 0}, invalid=${invalidChooser ? 1 : 0}).`,
          false
        );
      }
      const resolved = await debuggerSendCommand(target, "DOM.resolveNode", { backendNodeId: choosers[0], objectGroup });
      const objectId = resolved?.object?.objectId;
      if (!objectId) throw bridgeError("UI_NOT_READY", "Actual upload chooser input could not be resolved.", false);
      await assertProject();
      if (unexpectedChooser || invalidChooser || choosers.length !== 1) throw bridgeError("UI_NOT_READY", "Upload chooser changed before submission.", false);
      check();
      const injected = await debuggerSendCommand(target, "Runtime.callFunctionOn", {
        objectId,
        functionDeclaration: `function(b64,mime,name,project){const seg=location.pathname.split('/').filter(Boolean);const direct=seg[0]==='project'&&seg[1]===project;const accountScoped=seg[0]==='u'&&seg[1]!==''&&Number.isInteger(Number(seg[1]))&&Number(seg[1])>=0&&seg[2]==='project'&&seg[3]===project;if(!direct&&!accountScoped)return false;const input=this;if(!(input instanceof HTMLInputElement)||input.type!=='file'||input.disabled)return false;const raw=atob(b64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);const dt=new DataTransfer();dt.items.add(new File([bytes],name,{type:mime}));input.files=dt.files;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));return input.files.length===1;}`,
        arguments: [
          { value: payload.imageBytesBase64 },
          { value: payload.mimeType || "image/png" },
          { value: fileName },
          { value: payload.projectId }
        ],
        returnByValue: true,
        awaitPromise: true
      });
      if (!injected?.result?.value) throw bridgeError("MEDIA_FAILED", "Flow file input rejected the uploaded image bytes.", false);
      const oldIds = JSON.stringify(beforeIds ?? []);
      const uploadToken = fileName.slice(0, 46).toLowerCase();
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;
      let directMediaId = "";
      let galleryPollAttempt = 0;
      const tileReady = await waitForUpload(
        async () => {
          galleryPollAttempt += 1;
          const immediateId = await evaluate(`(${uploadedImageIdentity2.toString()})(${JSON.stringify(fileName)},${oldIds})`);
          if (typeof immediateId === "string" && uuidPattern.test(immediateId)) {
            directMediaId = immediateId;
            return true;
          }
          if (galleryPollAttempt === 1 || galleryPollAttempt % 6 === 0) {
            await evaluate(`(()=>{
            const norm=(s)=>(s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/\u0111/g,'d').replace(/\\s+/g,' ').trim();
            const navButtons=[...document.querySelectorAll('nav button, aside button, [role="navigation"] button, button')].filter((b)=>b.getBoundingClientRect().width>0&&b.getBoundingClientRect().left<280&&!b.disabled);
            const activeFiltered=navButtons.some((b)=>(b.getAttribute('aria-current')==='page'||b.getAttribute('aria-pressed')==='true'||b.classList.contains('active')||b.classList.contains('selected'))&&/^(?:videos?|characters?|scenes?|nhan vat|canh)$/.test(norm(b.innerText||b.getAttribute('aria-label'))));
            if(activeFiltered){
              const allMedia=navButtons.find((b)=>/^(?:all media|tat ca noi dung nghe nhin|tat ca)$/.test(norm(b.innerText||b.getAttribute('aria-label'))));
              allMedia?.click();
            }
            for(const sc of document.querySelectorAll('cdk-virtual-scroll-viewport, main, [class*="scroll"], [class*="gallery"]')){
              if(sc instanceof HTMLElement&&sc.scrollTop>0&&sc.scrollHeight>sc.clientHeight){sc.scrollTop=0;}
            }
            if(window.scrollY>0)window.scrollTo(0,0);
            return true;
          })()`).catch(() => false);
          }
          return await evaluate(`(()=>{
          const exact=[...document.querySelectorAll('button')].filter((b)=>(b.getAttribute('aria-label')||'')===${JSON.stringify(fileName)}&&b.getBoundingClientRect().width>0&&!b.disabled&&b.getAttribute('aria-disabled')!=='true');
          if(exact.length===1){exact[0].click();return true;}
          const tok=${JSON.stringify(uploadToken)};
          const fallback=[...document.querySelectorAll('button,[role="button"],a')].filter((el)=>{
            if(el.hasAttribute('disabled')||el.getAttribute('aria-disabled')==='true')return false;
            const aria=(el.getAttribute('aria-label')||'').toLowerCase();
            if(aria.includes(tok))return true;
            const img=el.querySelector('img[alt]');
            return Boolean(img&&(img.getAttribute('alt')||'').toLowerCase().includes(tok));
          });
          if(fallback.length===1){
            const targetEl=fallback[0];
            if(targetEl.getBoundingClientRect().width>0){targetEl.click();return true;}
            const tile=targetEl.closest('flow-image-tile');
            if(tile instanceof HTMLElement&&tile.getBoundingClientRect().width>0){tile.click();return true;}
          }
          return false;
        })()`);
        },
        Boolean,
        4e4
      );
      if (!tileReady) throw bridgeError("MEDIA_FAILED", "Uploaded image did not appear in the Flow gallery.", true);
      const mediaId = directMediaId || await waitForUpload(
        () => evaluate(`(${uploadedImageIdentity2.toString()})(${JSON.stringify(fileName)},${oldIds})`),
        (value) => uuidPattern.test(value || ""),
        15e3
      );
      if (!mediaId) throw bridgeError("MEDIA_FAILED", "Uploaded image appeared, but its provider media id could not be resolved.", true);
      await evaluate(`(()=>{if(document.querySelector('.cdk-overlay-container [role="menu"], .mat-mdc-menu-panel')){document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));}return true})()`).catch(() => false);
      await assertProject();
      return { mediaId };
    } finally {
      if (chooserListener) chrome.debugger.onEvent.removeListener(chooserListener);
      if (target && interceptEnabled) {
        await debuggerSendCommand(target, "Page.setInterceptFileChooserDialog", { enabled: false }).catch(() => void 0);
      }
      if (target && attachedHere) {
        await debuggerSendCommand(target, "Runtime.evaluate", {
          expression: `(() => { const dlg = [...document.querySelectorAll('[role="dialog"],mat-dialog-container')].find(el => el.getBoundingClientRect().width > 0 && /(?:rights to this image|rights to use this image|quy\u1EC1n s\u1EED d\u1EE5ng h\xECnh \u1EA3nh n\xE0y)/i.test((el.textContent || '').normalize('NFC'))); if (!dlg) return false; const cancel = [...dlg.querySelectorAll('button')].find(b => /^(cancel|h\u1EE7y|hu\u1EF7)$/i.test((b.textContent || '').trim())); cancel?.click(); return Boolean(cancel); })()`,
          returnByValue: true
        }).catch(() => void 0);
      }
      if (target) await debuggerSendCommand(target, "Runtime.releaseObjectGroup", { objectGroup }).catch(() => void 0);
      if (target && attachedHere) {
        await chrome.debugger.detach(target).catch(() => void 0);
      }
      releaseUi();
    }
  }
  async function handleMediaUpload(payload) {
    const isRetryablePreSubmitUiShift = (error) => {
      if (!error || typeof error !== "object") return false;
      const err = error;
      return err.code === "UI_NOT_READY" && err.retryable === true && typeof err.message === "string" && /^(?:Flow upload action moved before submission\.|Flow upload action was not available\.)$/.test(err.message);
    };
    let domRes;
    const maxPreSubmitAttempts = 3;
    for (let attempt = 1; attempt <= maxPreSubmitAttempts; attempt += 1) {
      try {
        domRes = await uploadImageViaFlowTabDom(payload);
        break;
      } catch (error) {
        if (attempt < maxPreSubmitAttempts && isRetryablePreSubmitUiShift(error)) {
          await new Promise((resolve) => setTimeout(resolve, 350 * attempt));
          continue;
        }
        throw error;
      }
    }
    if (domRes?.mediaId) {
      return {
        mediaId: domRes.mediaId,
        type: "IMAGE",
        projectId: payload.projectId,
        mimeType: payload.mimeType,
        fileName: payload.fileName
      };
    }
    throw bridgeError("MEDIA_FAILED", "DOM upload returned no verified media id; refusing an API resubmission.", false);
  }
  async function handleCancel(payload) {
    const mediaId = String(payload?.mediaId ?? "").trim();
    const projectId = String(payload?.projectId ?? "").trim();
    const stoppedPollers = flowBatch.stopBatchPolling({
      requestId: payload?.requestId,
      projectId: projectId || void 0,
      mediaId: mediaId || void 0
    });
    const abortedRequestIds = [];
    if (payload?.requestId) {
      markGenerationAborted(payload.requestId);
      abortedRequestIds.push(payload.requestId);
    }
    if (mediaId) {
      for (const reqId of activeGenerationRequestIds) {
        if (getGenerationMediaIds(reqId).includes(mediaId)) {
          markGenerationAborted(reqId);
          flowBatch.stopBatchPolling({ requestId: reqId, projectId: projectId || void 0, mediaId });
          if (!abortedRequestIds.includes(reqId)) abortedRequestIds.push(reqId);
        }
      }
    }
    if (!mediaId) {
      return {
        ok: true,
        providerCancelled: false,
        localAborted: true,
        stoppedPollers,
        abortedRequestIds,
        warning: "No provider mediaId was recorded yet; aborted local request and stopped active pollers."
      };
    }
    const tab = await findFlowTab(projectId || void 0).catch(() => null);
    if (!tab) {
      return {
        ok: false,
        providerCancelled: false,
        localAborted: true,
        stoppedPollers,
        abortedRequestIds,
        warning: "No active Google Flow tab was open to deliver provider cancellation."
      };
    }
    if (isFlowGoogleOrigin(tab.url)) {
      const flowCancel = await flowSession.cancelFlowGoogleMedia(tab, projectId, mediaId);
      return {
        ...flowCancel,
        localAborted: true,
        stoppedPollers,
        abortedRequestIds
      };
    }
    const legacy = await aisandboxFetch("flowMedia:cancelGeneration", buildCancelRequest(mediaId));
    return {
      ...legacy ?? {},
      ok: true,
      origin: "labs.google",
      providerCancelled: true,
      localAborted: true,
      stoppedPollers,
      abortedRequestIds
    };
  }
  var projectListFlight;
  function loadProjectListOnce() {
    if (!projectListFlight) {
      const work = handleProjectList();
      projectListFlight = work;
      void work.finally(() => {
        if (projectListFlight === work) projectListFlight = void 0;
      }).catch(() => {
      });
    }
    return projectListFlight;
  }
  async function handleRequest(request) {
    try {
      switch (request.type) {
        case "FLOWGRAPH_ACCOUNT_STATUS":
          return makeResponse(request.requestId, await handleAccountStatus());
        case "FLOWGRAPH_FLOW_STATUS":
          return makeResponse(request.requestId, await pingFlowTab());
        case "FLOWGRAPH_CREDITS":
          return makeResponse(request.requestId, await handleCredits());
        case "FLOWGRAPH_PROJECT_LIST": {
          const data = await loadProjectListOnce();
          return makeResponse(request.requestId, data);
        }
        case "FLOWGRAPH_PROJECT_MEDIA_LIST": {
          const projectId = request.payload?.projectId || "";
          if (!/^[0-9a-f-]{36}$/i.test(projectId)) {
            throw bridgeError("INVALID_INPUT", "An exact Google Flow project ID is required.", false);
          }
          const tab = await findFlowTab(projectId);
          if (!tab?.id || projectIdFromUrl(tab.url ?? "") !== projectId || tab.discarded) {
            throw bridgeError("PROJECT_MISMATCH", "Open the matching Google Flow project to list its media.", false);
          }
          const response = await timeoutable(runFlowBatchPageRpc({
            tabId: tab.id,
            rpcId: FLOW_BATCH_RPC.PROJECT_MEDIA,
            fReq: buildFlowProjectMediaRequest(projectId),
            maxText: 12e6
          }), REQUEST_TIMEOUT_MS);
          const payload = firstFlowBatchPayload(response.text, FLOW_BATCH_RPC.PROJECT_MEDIA);
          return makeResponse(request.requestId, parseProviderProjectMediaListing(payload, projectId));
        }
        case "FLOWGRAPH_PROJECT_CREATE": {
          const payload = request.payload ?? {};
          const rawTitle = typeof payload.projectTitle === "string" ? payload.projectTitle.trim().slice(0, 100) : "";
          return makeResponse(request.requestId, await handleProjectCreate(rawTitle));
        }
        case "FLOWGRAPH_PROJECT_SELECT": {
          if (hasActiveGenerationFlights()) {
            throw bridgeError(
              "GENERATION_IN_PROGRESS",
              "Cannot switch Google Flow projects while a generation is in progress.",
              false
            );
          }
          const payload = request.payload;
          if (!payload?.projectId) throw bridgeError("INVALID_INPUT", "projectId is required", false);
          const existing = await findFlowTab();
          if (!existing?.id || !existing.url || !isFlowGoogleOrigin(existing.url)) {
            throw bridgeError("FLOW_ACCOUNT_UNVERIFIED", "H\xE3y m\u1EDF Google Flow b\u1EB1ng \u0111\xFAng t\xE0i kho\u1EA3n r\u1ED3i ch\u1ECDn d\u1EF1 \xE1n. Kh\xF4ng th\u1EC3 \u0111o\xE1n t\xE0i kho\u1EA3n t\u1EEB cache.", false);
          }
          const currentFlowUrl = new URL(existing.url);
          if (/^\/404(?:\/|$)/.test(currentFlowUrl.pathname)) {
            throw bridgeError("FLOW_ACCOUNT_UNVERIFIED", "Tab Flow \u0111ang \u1EDF trang 404; m\u1EDF l\u1EA1i \u0111\xFAng t\xE0i kho\u1EA3n Google tr\u01B0\u1EDBc khi ch\u1ECDn d\u1EF1 \xE1n.", false);
          }
          const accountSlot = currentFlowUrl.pathname.match(/^\/u\/(\d+)(?:\/|$)/)?.[1];
          const targetUrl = `https://flow.google.com/${accountSlot === void 0 ? "" : `u/${accountSlot}/`}project/${payload.projectId}`;
          let targetTabId;
          try {
            if (existing?.id !== void 0) {
              targetTabId = existing.id;
              if (!isTargetProjectUrl(existing.url, payload.projectId, accountSlot)) {
                await chrome.tabs.update(targetTabId, { url: targetUrl });
              }
            } else {
              const created = await chrome.tabs.create({ url: targetUrl, active: false });
              targetTabId = created.id;
            }
            if (targetTabId === void 0) throw new Error("Flow tab was not created");
            let confirmed = false;
            let retriedNavigation = false;
            for (let attempt = 0; attempt < 30; attempt++) {
              const current = await chrome.tabs.get(targetTabId);
              const onTargetUrl = isTargetProjectUrl(current.url, payload.projectId, accountSlot);
              if (!onTargetUrl && current.status === "complete" && isFlowGoogleOrigin(current.url ?? "")) {
                const dismissed = attempt === 0 || attempt % 4 === 0 ? await dismissFlowOnboardingPopup(targetTabId) : false;
                if (dismissed || !retriedNavigation && attempt >= 6) {
                  retriedNavigation = true;
                  await chrome.tabs.update(targetTabId, { url: targetUrl }).catch(() => void 0);
                  await new Promise((resolve) => setTimeout(resolve, 350));
                  continue;
                }
              }
              if (current.status === "complete" && onTargetUrl && !current.title?.includes("Kh\xF4ng t\xECm th\u1EA5y trang")) {
                const probe = await chrome.scripting.executeScript({
                  target: { tabId: targetTabId },
                  world: "ISOLATED",
                  func: () => ({
                    url: location.href,
                    notFound: /404|not found|không tìm thấy trang/i.test(document.title),
                    hasProjectSurface: Boolean(document.querySelector('textarea, [contenteditable="true"], [data-testid*="project"], [class*="project"]'))
                  })
                }).catch(() => []);
                const observed = probe[0]?.result;
                if (observed && isTargetProjectUrl(observed.url, payload.projectId, accountSlot) && !observed.notFound && observed.hasProjectSurface) {
                  await dismissFlowOnboardingPopup(targetTabId);
                  confirmed = true;
                  break;
                }
                if (attempt % 4 === 0) {
                  await dismissFlowOnboardingPopup(targetTabId);
                }
              }
              await new Promise((resolve) => setTimeout(resolve, 350));
            }
            if (!confirmed) throw new Error("Flow project editor was not verified after navigation");
            flowSession.activeProjectId = payload.projectId;
          } catch {
            throw bridgeError(
              "PROJECT_SELECT_UNCONFIRMED",
              "Kh\xF4ng th\u1EC3 m\u1EDF \u0111\xFAng d\u1EF1 \xE1n tr\xEAn tab Google Flow. Ki\u1EC3m tra tab Flow v\xE0 th\u1EED l\u1EA1i.",
              true
            );
          }
          return makeResponse(request.requestId, { projectId: payload.projectId, selectedAt: (/* @__PURE__ */ new Date()).toISOString() });
        }
        case "FLOWGRAPH_MEDIA_UPLOAD":
          return makeResponse(request.requestId, await handleMediaUpload(request.payload));
        case "FLOWGRAPH_ABORT_GENERATE": {
          const abortPayload = request.payload;
          const targetId = abortPayload?.requestId || request.requestId;
          markGenerationAborted(targetId);
          const flight = getGenerationFlight(targetId);
          const stoppedPollers = flowBatch.stopBatchPolling({
            requestId: targetId,
            projectId: flight?.projectId || void 0
          });
          let providerCancelled = false;
          const warnings = [];
          if (flight?.projectId) {
            for (const mediaId of getGenerationMediaIds(targetId)) {
              if (claimGenerationMediaCancellation(targetId, mediaId)) {
                const res = await handleCancel({
                  projectId: flight.projectId,
                  mediaId,
                  requestId: targetId
                }).catch((err) => ({
                  providerCancelled: false,
                  warning: err instanceof Error ? err.message : String(err)
                }));
                if (res.providerCancelled === true) providerCancelled = true;
                if (typeof res.warning === "string" && res.warning) warnings.push(res.warning);
              }
            }
          }
          return makeResponse(request.requestId, {
            aborted: true,
            requestId: targetId,
            stoppedPollers,
            providerCancelled,
            ...warnings.length ? { warning: warnings[0] } : {}
          });
        }
        case "FLOWGRAPH_GENERATE_PROGRESS":
          return makeResponse(request.requestId, { ok: true });
        case "FLOWGRAPH_GENERATE_BATCH": {
          const payload = request.payload;
          activeGenerationRequestIds.add(request.requestId);
          try {
            return makeResponse(request.requestId, await dispatchT2iBatch(payload, request.requestId));
          } finally {
            activeGenerationRequestIds.delete(request.requestId);
          }
        }
        case "FLOWGRAPH_GENERATE": {
          const genPayload = request.payload;
          activeGenerationRequestIds.add(request.requestId);
          trackGenerationStart(request.requestId, genPayload.projectId);
          try {
            if (isGenerationAborted(request.requestId)) {
              return makeError(request.requestId, "CANCELLED", "Generation aborted", false);
            }
            const data = await handleGenerate(genPayload, request.requestId);
            if (data?.mediaId) emitGenerateProgress(request.requestId, data.mediaId);
            if (isGenerationAborted(request.requestId)) {
              flowBatch.stopBatchPolling({
                requestId: request.requestId,
                projectId: genPayload.projectId,
                mediaId: data?.mediaId
              });
              if (data?.mediaId && claimGenerationMediaCancellation(request.requestId, data.mediaId)) {
                const cancelOutcome = await handleCancel({
                  projectId: genPayload.projectId,
                  mediaId: data.mediaId,
                  requestId: request.requestId
                }).catch((err) => ({
                  providerCancelled: false,
                  warning: err instanceof Error ? err.message : String(err)
                }));
                if (cancelOutcome.providerCancelled === false && typeof cancelOutcome.warning === "string") {
                  console.warn("[FlowGraph] Late generation abort provider warning:", cancelOutcome.warning);
                }
              }
              return makeError(request.requestId, "CANCELLED", "Generation aborted", false);
            }
            return makeResponse(request.requestId, data);
          } finally {
            activeGenerationRequestIds.delete(request.requestId);
            endGeneration(request.requestId);
          }
        }
        case "FLOWGRAPH_MEDIA_STATUS":
          return makeResponse(request.requestId, await handleMediaStatus(request.payload));
        case "FLOWGRAPH_MEDIA_DOWNLOAD":
          return makeResponse(request.requestId, await downloadMedia(request.payload));
        case "FLOWGRAPH_STITCH_CAPTURE": {
          const payload = request.payload;
          if (!payload || !/^[0-9a-f-]{36}$/i.test(payload.mediaId ?? "") || !/^[0-9a-f-]{36}$/i.test(payload.projectId ?? "")) {
            throw bridgeError("INVALID_INPUT", "Stitch capture requires exact project and VIDEO media IDs.", false);
          }
          const tab = await findFlowTab(payload.projectId);
          if (!tab?.id || projectIdFromUrl(tab.url ?? "") !== payload.projectId) {
            throw bridgeError("PROJECT_MISMATCH", "Stitch capture must stay in the correct Flow project.", false);
          }
          const targetResolution = payload.targetResolution;
          if (targetResolution !== void 0 && !["270p", "720p", "1080p", "4K"].includes(targetResolution)) {
            throw bridgeError("INVALID_INPUT", "Video resolution must be 270p, 720p, 1080p or 4K.", false);
          }
          const keepOnEditor = payload.keepOnEditor === true;
          const dataUrl = await resolveVideoUrlViaDebugger(
            tab.id,
            tab.url,
            payload.mediaId,
            false,
            true,
            targetResolution,
            { priority: 0, keepOnEditor }
          );
          if (!dataUrl.startsWith("data:video/mp4;base64,")) {
            throw bridgeError("MEDIA_FAILED", "Provider returned no verified video bytes.", false);
          }
          return makeResponse(request.requestId, {
            mediaId: payload.mediaId,
            projectId: payload.projectId,
            mimeType: "video/mp4",
            dataUrl
          });
        }
        case "FLOWGRAPH_IMAGE_CAPTURE": {
          const payload = request.payload;
          if (!payload || !/^[0-9a-f-]{36}$/i.test(payload.mediaId ?? "") || !payload.projectId) {
            throw bridgeError("INVALID_INPUT", "Image capture requires exact project and IMAGE media IDs.", false);
          }
          const mediaId = payload.mediaId;
          const projectId = payload.projectId;
          const tab = await findFlowTab(projectId);
          if (!tab?.id || projectIdFromUrl(tab.url ?? "") !== projectId) {
            throw bridgeError("PROJECT_MISMATCH", "Image capture must stay in the correct Flow project.", false);
          }
          const tabId = tab.id;
          const fetchBytesInServiceWorker = async (url) => {
            const modes = shouldIncludeFlowCredentials(url) ? ["include", "omit"] : ["omit", "include"];
            for (const credentials of modes) {
              try {
                const resp = await timeoutable(fetch(url, { credentials }), DOWNLOAD_TIMEOUT_MS);
                if (!resp.ok) continue;
                const bytes = new Uint8Array(await resp.arrayBuffer());
                const validated = bytesToValidatedImageDataUrl(bytes);
                if (validated) return validated;
              } catch {
              }
            }
            return null;
          };
          const fetchBytesInMainWorld = async (url) => {
            try {
              const res = await timeoutable(
                chrome.scripting.executeScript({
                  target: { tabId },
                  world: "MAIN",
                  args: [projectId, url],
                  func: async (expectedProject, targetUrl) => {
                    const cleanProj = expectedProject.replace(/[^a-zA-Z0-9_-]/g, "");
                    if (!new RegExp(`^(?:/u/\\d+)?/project/${cleanProj}(?:/|$)`).test(location.pathname)) {
                      return { ok: false };
                    }
                    const encodeRasterBuf = (buf) => {
                      if (buf.byteLength < 12 || buf.byteLength > 45e6) return null;
                      const isPng = buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71;
                      const isJpg = buf[0] === 255 && buf[1] === 216 && buf[2] === 255;
                      const isWebp = buf[0] === 82 && buf[1] === 73 && buf[2] === 70 && buf[3] === 70 && buf[8] === 87 && buf[9] === 69 && buf[10] === 66 && buf[11] === 80;
                      const isGif = buf[0] === 71 && buf[1] === 73 && buf[2] === 70 && buf[3] === 56;
                      const isAvif = buf[4] === 102 && buf[5] === 116 && buf[6] === 121 && buf[7] === 112;
                      if (!isPng && !isJpg && !isWebp && !isGif && !isAvif) return null;
                      const mimeType = isPng ? "image/png" : isJpg ? "image/jpeg" : isWebp ? "image/webp" : isGif ? "image/gif" : "image/avif";
                      const chunks = [];
                      for (let i = 0; i < buf.length; i += 32768) {
                        chunks.push(String.fromCharCode(...buf.subarray(i, i + 32768)));
                      }
                      return { ok: true, mimeType, dataUrl: `data:${mimeType};base64,${btoa(chunks.join(""))}` };
                    };
                    let parsedTarget;
                    try {
                      parsedTarget = new URL(targetUrl, location.href);
                    } catch {
                      return { ok: false };
                    }
                    const sameOrigin = parsedTarget.origin === location.origin;
                    const accountPrefix = /^\/u\/\d+(?=\/|$)/.exec(location.pathname)?.[0] ?? "";
                    const urlsToTry = [parsedTarget.href];
                    if (sameOrigin && accountPrefix && /^\/asb\/.+/i.test(parsedTarget.pathname)) {
                      urlsToTry.push(`${location.origin}${accountPrefix}${parsedTarget.pathname}${parsedTarget.search}`);
                    }
                    const credModes = sameOrigin ? ["include", "omit"] : ["omit", "include"];
                    for (const candidateUrl of urlsToTry) {
                      for (const credentials of credModes) {
                        try {
                          const resp = await fetch(candidateUrl, { credentials });
                          if (!resp.ok) continue;
                          const encoded = encodeRasterBuf(new Uint8Array(await resp.arrayBuffer()));
                          if (encoded) return encoded;
                        } catch {
                        }
                      }
                    }
                    try {
                      const img = new Image();
                      if (!sameOrigin) img.crossOrigin = "anonymous";
                      const loaded = await new Promise((resolve) => {
                        const timer = setTimeout(() => resolve(false), 6e3);
                        img.onload = () => {
                          clearTimeout(timer);
                          resolve(true);
                        };
                        img.onerror = () => {
                          clearTimeout(timer);
                          resolve(false);
                        };
                        img.src = urlsToTry[0];
                      });
                      if (loaded && img.naturalWidth > 0 && img.naturalHeight > 0) {
                        const canvas = document.createElement("canvas");
                        canvas.width = img.naturalWidth;
                        canvas.height = img.naturalHeight;
                        const ctx = canvas.getContext("2d");
                        if (ctx) {
                          ctx.drawImage(img, 0, 0);
                          const rendered = canvas.toDataURL("image/png");
                          if (rendered.startsWith("data:image/png;base64,")) {
                            return { ok: true, mimeType: "image/png", dataUrl: rendered };
                          }
                        }
                      }
                    } catch {
                    }
                    return { ok: false };
                  }
                }),
                DOWNLOAD_TIMEOUT_MS
              );
              const captured2 = res?.[0]?.result;
              if (captured2?.ok && captured2.mimeType && captured2.dataUrl?.startsWith("data:image/")) {
                return { mimeType: captured2.mimeType, dataUrl: captured2.dataUrl };
              }
            } catch {
            }
            return null;
          };
          const tabAccountSlot = (() => {
            try {
              return new URL(tab.url ?? "").pathname.match(/^\/u\/(\d+)(?:\/|$)/)?.[1];
            } catch {
              return void 0;
            }
          })();
          const attemptedUrls = /* @__PURE__ */ new Set();
          const tryCandidates = async (urls, provenanceVerified = false, skipMainWorldUrl2) => {
            for (const candidate of collectAllowedFlowImageCandidates(urls, mediaId, {
              provenanceVerified,
              accountSlot: tabAccountSlot
            })) {
              if (attemptedUrls.has(candidate)) continue;
              attemptedUrls.add(candidate);
              const mainFirst = shouldFetchImageInPageMainWorldFirst(candidate);
              if (mainFirst) {
                const fromMain = candidate === skipMainWorldUrl2 ? null : await fetchBytesInMainWorld(candidate);
                if (fromMain) return fromMain;
                const fromSw = await fetchBytesInServiceWorker(candidate);
                if (fromSw) return fromSw;
              } else {
                const fromSw = await fetchBytesInServiceWorker(candidate);
                if (fromSw) return fromSw;
                const fromMain = await fetchBytesInMainWorld(candidate);
                if (fromMain) return fromMain;
              }
            }
            return null;
          };
          const rpcMediaStatus = await flowBatch.pollFlowBatchMediaStatus({ mediaId, projectId, mediaType: "IMAGE" }, "IMAGE").catch(() => void 0);
          const rpcVerifiedUrl = rpcMediaStatus?.status === "SUCCESSFUL" && rpcMediaStatus.media?.mediaId === mediaId && rpcMediaStatus.media.projectId === projectId && rpcMediaStatus.media.type === "IMAGE" && rpcMediaStatus.media.previewUrl ? rpcMediaStatus.media.previewUrl : void 0;
          if (rpcVerifiedUrl && isSignedFlowContentImageUrl(rpcVerifiedUrl)) {
            const fullResCaptured = await tryCandidates([rpcVerifiedUrl], true);
            if (fullResCaptured?.dataUrl?.startsWith("data:image/")) {
              return makeResponse(request.requestId, {
                mediaId,
                projectId,
                mimeType: fullResCaptured.mimeType || "image/png",
                dataUrl: fullResCaptured.dataUrl
              });
            }
          }
          const pageProbe = await timeoutable(
            chrome.scripting.executeScript({
              target: { tabId },
              world: "MAIN",
              args: [mediaId, projectId],
              func: async (id, expectedProject) => {
                const cleanProj = expectedProject.replace(/[^a-zA-Z0-9_-]/g, "");
                if (!new RegExp(`^(?:/u/\\d+)?/project/${cleanProj}(?:/|$)`).test(location.pathname)) {
                  return { ok: false, error: "Project route mismatch during image capture." };
                }
                const toAbsolute = (raw) => {
                  const trimmed = String(raw || "").trim();
                  if (!trimmed) return "";
                  try {
                    return new URL(trimmed, location.href).href;
                  } catch {
                    return "";
                  }
                };
                const domUrls = [];
                const pushUrl = (raw) => {
                  const resolved = toAbsolute(raw);
                  if (resolved && !domUrls.includes(resolved)) domUrls.push(resolved);
                };
                const targetLower = id.toLowerCase();
                const attrMatches = (node) => {
                  if (!node) return false;
                  for (const key of ["data-media-id", "data-asset-id", "data-id"]) {
                    if (String(node.getAttribute(key) || "").toLowerCase() === targetLower) return true;
                  }
                  return false;
                };
                const tileImg = Array.from(document.querySelectorAll("img")).find((img) => {
                  if (attrMatches(img)) return true;
                  const holder = img.closest("flow-image-tile, flow-tile-container, [data-media-id], [data-asset-id], [data-id]");
                  return attrMatches(holder);
                });
                if (tileImg) {
                  pushUrl(tileImg.currentSrc);
                  pushUrl(tileImg.src);
                  pushUrl(tileImg.getAttribute("src"));
                }
                const exactIdImg = Array.from(document.querySelectorAll("img")).find((img) => {
                  try {
                    const u = new URL(img.currentSrc || img.src, location.href);
                    return u.protocol === "https:" && u.hostname === "flow-content.google" && new RegExp(`^/image/${id}(?:=[a-z0-9_-]+)?$`, "i").test(u.pathname);
                  } catch {
                    return false;
                  }
                });
                if (exactIdImg) {
                  pushUrl(exactIdImg.currentSrc);
                  pushUrl(exactIdImg.src);
                }
                const sameOriginCandidate = domUrls.find((u) => {
                  try {
                    const parsed = new URL(u);
                    return parsed.origin === location.origin && /^(?:\/u\/\d+)?\/asb\/.+/i.test(parsed.pathname);
                  } catch {
                    return false;
                  }
                });
                if (sameOriginCandidate) {
                  try {
                    const resp = await fetch(sameOriginCandidate, { credentials: "include" });
                    if (resp.ok) {
                      const buf = new Uint8Array(await resp.arrayBuffer());
                      if (buf.byteLength >= 12 && buf.byteLength <= 45e6) {
                        const isPng = buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71;
                        const isJpg = buf[0] === 255 && buf[1] === 216 && buf[2] === 255;
                        const isWebp = buf[0] === 82 && buf[1] === 73 && buf[2] === 70 && buf[3] === 70 && buf[8] === 87 && buf[9] === 69 && buf[10] === 66 && buf[11] === 80;
                        const isGif = buf[0] === 71 && buf[1] === 73 && buf[2] === 70 && buf[3] === 56;
                        const isAvif = buf[4] === 102 && buf[5] === 116 && buf[6] === 121 && buf[7] === 112;
                        if (isPng || isJpg || isWebp || isGif || isAvif) {
                          const mimeType = isPng ? "image/png" : isJpg ? "image/jpeg" : isWebp ? "image/webp" : isGif ? "image/gif" : "image/avif";
                          const chunks = [];
                          for (let i = 0; i < buf.length; i += 32768) {
                            chunks.push(String.fromCharCode(...buf.subarray(i, i + 32768)));
                          }
                          return { ok: true, mimeType, dataUrl: `data:${mimeType};base64,${btoa(chunks.join(""))}`, domUrls };
                        }
                      }
                    }
                  } catch {
                  }
                }
                let canvasDataUrl;
                const decodedImg = tileImg || exactIdImg;
                if (decodedImg && decodedImg.complete && decodedImg.naturalWidth > 0 && decodedImg.naturalHeight > 0) {
                  try {
                    const canvas = document.createElement("canvas");
                    canvas.width = decodedImg.naturalWidth;
                    canvas.height = decodedImg.naturalHeight;
                    const ctx = canvas.getContext("2d");
                    if (ctx) {
                      ctx.drawImage(decodedImg, 0, 0);
                      const rendered = canvas.toDataURL("image/png");
                      if (rendered.startsWith("data:image/png;base64,")) canvasDataUrl = rendered;
                    }
                  } catch {
                  }
                }
                return { ok: false, domUrls, triedSameOriginUrl: sameOriginCandidate, canvasDataUrl };
              }
            }),
            DOWNLOAD_TIMEOUT_MS
          );
          const probeResult = pageProbe?.[0]?.result;
          if (probeResult?.ok && probeResult.dataUrl?.startsWith("data:image/")) {
            return makeResponse(request.requestId, {
              mediaId,
              projectId,
              mimeType: probeResult.mimeType || "image/png",
              dataUrl: probeResult.dataUrl
            });
          }
          const skipMainWorldUrl = probeResult?.triedSameOriginUrl;
          let captured = await tryCandidates(probeResult?.domUrls ?? [], true, skipMainWorldUrl);
          if (!captured && payload.url) {
            captured = await tryCandidates([payload.url], false, skipMainWorldUrl);
          }
          if (!captured && rpcVerifiedUrl) {
            captured = await tryCandidates([rpcVerifiedUrl], true, skipMainWorldUrl);
          }
          if (!captured) {
            try {
              const listing = await timeoutable(
                runFlowBatchPageRpc({
                  tabId,
                  rpcId: FLOW_BATCH_RPC.PROJECT_MEDIA,
                  fReq: buildFlowProjectMediaRequest(projectId)
                }),
                1e4
              );
              const listingPayload = firstFlowBatchPayload(listing.text, FLOW_BATCH_RPC.PROJECT_MEDIA);
              const entry = extractProviderProjectMediaIndex(listingPayload, projectId).find(
                (item) => item.mediaId.toLowerCase() === mediaId.toLowerCase() && item.mediaType === "IMAGE"
              );
              if (entry) {
                captured = await tryCandidates([entry.previewUrl, entry.thumbnailUrl], true);
              }
            } catch {
            }
          }
          if (!captured && probeResult?.canvasDataUrl?.startsWith("data:image/png;base64,")) {
            captured = { mimeType: "image/png", dataUrl: probeResult.canvasDataUrl };
          }
          if (!captured?.dataUrl?.startsWith("data:image/")) {
            throw bridgeError("MEDIA_FAILED", probeResult?.error || "Could not capture Flow image bytes.", false);
          }
          return makeResponse(request.requestId, {
            mediaId,
            projectId,
            mimeType: captured.mimeType || "image/png",
            dataUrl: captured.dataUrl
          });
        }
        case "FLOWGRAPH_CANCEL":
          return makeResponse(request.requestId, await handleCancel(request.payload));
        case "FLOWGRAPH_PROXY_FETCH":
          return handleProxyFetch(request.requestId, request.payload);
        case "FLOWGRAPH_SYNC_SET_BATCH":
        case "FLOWGRAPH_SYNC_SET_BATCH_COUNT":
          return makeResponse(request.requestId, await forwardSyncWrite(request));
        default:
          return makeError(request.requestId, "UNSUPPORTED_MESSAGE", `Unsupported message type: ${request.type}`);
      }
    } catch (error) {
      const normalized = normalizeError(error);
      return makeError(request.requestId, normalized.code, normalized.message, normalized.retryable, normalized.reason);
    }
  }
  async function pumpHiddenVirtualScrollFrame(target) {
    const hidden = await debuggerSendCommand(target, "Runtime.evaluate", {
      expression: `document.visibilityState === 'hidden'`,
      returnByValue: true
    }).then((res) => Boolean(res?.result?.value)).catch(() => false);
    if (!hidden) return;
    await timeoutable(
      debuggerSendCommand(target, "Page.captureScreenshot", {
        format: "jpeg",
        quality: 1,
        clip: { x: 0, y: 0, width: 1, height: 1, scale: 1 },
        optimizeForSpeed: true
      }),
      2500
    ).catch(() => void 0);
  }
  async function clearRealtimeFrameBindings(tab, fields) {
    if (tab.id === void 0 || fields.length === 0) return;
    const expectedProjectId = projectIdFromUrl(tab.url ?? "");
    if (!expectedProjectId) {
      throw bridgeError("PROJECT_MISMATCH", "Cannot clear frame bindings outside an exact Flow project.", false);
    }
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to clear frame bindings: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      const inspectField = async (field) => {
        const response = await debuggerSendCommand(target, "Runtime.evaluate", {
          expression: `((field, projectId) => {
          const onProject = location.pathname.includes('/project/' + projectId);
          if (!onProject) return { onProject: false, uiReady: false, hasMedia: false };
          const swap = [...document.querySelectorAll('button')].find((button) =>
            [...button.querySelectorAll('i.google-symbols, .google-symbols, i.material-icons')]
              .some((icon) => (icon.textContent || '').trim() === 'swap_horiz'));
          if (!swap) {
            const editor = document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
              || document.querySelector('.ProseMirror[contenteditable="true"]')
              || document.querySelector('[role="textbox"][contenteditable="true"]');
            // Accept both Image chips (Nano Banana / Imagen / settings-trigger-button)
            // and Video chips (including collapsed duration-only labels like "8 gi\xE2y" / "720p \xB7 8s").
            const composerChip = [...document.querySelectorAll('button')]
              .some((button) => {
                const rect = button.getBoundingClientRect();
                if (rect.width <= 0 || rect.height <= 0) return false;
                if (button.classList.contains('settings-trigger-button')) return true;
                if (button.getAttribute('aria-haspopup') !== 'menu') return false;
                const text = (button.innerText || '').replace(/\\s+/g, ' ').trim();
                return /^(?:video|veo|omni|nano\\s*banana|imagen)\\b|video\\s*\xB7|\\d+\\s*(?:gi\xE2y|s\\b|secs?|seconds?)|\\b(?:720p|1080p|4k)\\b|crop_/i.test(text);
              });
            const generate = [...document.querySelectorAll('button')].some((button) =>
              button.classList.contains('generate-icon-button')
              || (button.classList.contains('prompt-warning-button') && button.getBoundingClientRect().width > 0)
              || /kh\xF4ng \u0111\u1EE7 t\xEDn d\u1EE5ng|insufficient credits?|not enough credits?/i.test(button.getAttribute('aria-label') || '')
              || [...button.querySelectorAll('i.google-symbols, .google-symbols, .material-icons, .material-symbols-outlined')]
                .some((icon) => (icon.textContent || '').trim() === 'arrow_forward'));
            // Plain Image or Video composer: frame slots are introduced only after the
            // user chooses Animate. A stable editor/chip/Generate (or credit-warning) trio proves
            // that absent slot controls mean there is no stale frame to clear.
            return { onProject: true, uiReady: Boolean(editor && composerChip && generate), hasMedia: false };
          }
          const root = field === 'startImage' ? swap.previousElementSibling : swap.nextElementSibling;
          const hasMedia = Boolean(root?.querySelector('img, video, [data-media-id]'));
          const button = root?.matches?.('button') ? root : root?.querySelector('button');
          return {
            onProject: true,
            uiReady: true,
            hasMedia,
            clickable: Boolean(button),
          };
        })(${JSON.stringify(field)}, ${JSON.stringify(expectedProjectId)})`,
          returnByValue: true
        });
        return response.result?.value;
      };
      for (const field of [...fields].reverse()) {
        const readyDeadline = Date.now() + 4e3;
        let before;
        do {
          before = await inspectField(field);
          if (!before?.onProject) {
            throw bridgeError("PROJECT_MISMATCH", "Flow navigated away from the expected project.", false);
          }
          if (before.uiReady) break;
          await new Promise((resolve) => setTimeout(resolve, 150));
        } while (Date.now() < readyDeadline);
        if (!before?.uiReady) {
          throw bridgeError("UI_NOT_READY", "Flow frame controls did not become ready after mode switch.", true);
        }
        if (!before.hasMedia) continue;
        if (!before.clickable) {
          throw bridgeError("UI_NOT_READY", `Flow ${field} control is not clickable.`, true);
        }
        const activation = await debuggerSendCommand(target, "Runtime.evaluate", {
          expression: `((field, projectId) => {
          if (!location.pathname.includes('/project/' + projectId)) {
            return { ok: false, reason: 'project-mismatch' };
          }
          const swap = [...document.querySelectorAll('button')].find((button) =>
            [...button.querySelectorAll('i.google-symbols, .google-symbols, i.material-icons')]
              .some((icon) => (icon.textContent || '').trim() === 'swap_horiz'));
          const root = field === 'startImage' ? swap?.previousElementSibling : swap?.nextElementSibling;
          const button = root?.matches?.('button') ? root : root?.querySelector('button');
          if (!button || !root?.querySelector('img, video, [data-media-id]')) {
            return { ok: false, reason: 'bound-slot-not-found' };
          }
          button.click();
          return { ok: true };
        })(${JSON.stringify(field)}, ${JSON.stringify(expectedProjectId)})`,
          returnByValue: true
        });
        if (!activation.result?.value?.ok) {
          throw bridgeError(
            activation.result?.value?.reason === "project-mismatch" ? "PROJECT_MISMATCH" : "UI_NOT_READY",
            `Could not activate Flow ${field} control (${activation.result?.value?.reason ?? "unknown"}).`,
            true
          );
        }
        const deadline = Date.now() + 3e3;
        let after;
        let cleared = false;
        while (Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 150));
          after = await inspectField(field);
          if (!after?.onProject) {
            throw bridgeError("PROJECT_MISMATCH", "Flow navigated away while clearing frame media.", false);
          }
          if (after.uiReady && !after.hasMedia) {
            cleared = true;
            break;
          }
        }
        if (!cleared) {
          throw bridgeError("PREFLIGHT_FAILED", `Could not clear stale Flow frame binding: ${field}.`, true);
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      const verification = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression: `((fields, projectId) => {
        const onProject = location.pathname.includes('/project/' + projectId);
        if (!onProject) return { onProject: false, uiReady: false, remaining: [] };
        const swap = [...document.querySelectorAll('button')].find((button) =>
          [...button.querySelectorAll('i.google-symbols, .google-symbols, i.material-icons')]
            .some((icon) => (icon.textContent || '').trim() === 'swap_horiz'));
        if (!swap) {
          const editor = document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
            || document.querySelector('.ProseMirror[contenteditable="true"]')
            || document.querySelector('[role="textbox"][contenteditable="true"]');
          const composerChip = [...document.querySelectorAll('button')]
            .some((button) => {
              const rect = button.getBoundingClientRect();
              if (rect.width <= 0 || rect.height <= 0) return false;
              if (button.classList.contains('settings-trigger-button')) return true;
              if (button.getAttribute('aria-haspopup') !== 'menu') return false;
              const text = (button.innerText || '').replace(/\\s+/g, ' ').trim();
              return /^(?:video|veo|omni|nano\\s*banana|imagen)\\b|video\\s*\xB7|\\d+\\s*(?:gi\xE2y|s\\b|secs?|seconds?)|\\b(?:720p|1080p|4k)\\b|crop_/i.test(text);
            });
          const generate = [...document.querySelectorAll('button')].some((button) =>
            button.classList.contains('generate-icon-button')
            || (button.classList.contains('prompt-warning-button') && button.getBoundingClientRect().width > 0)
            || /kh\xF4ng \u0111\u1EE7 t\xEDn d\u1EE5ng|insufficient credits?|not enough credits?/i.test(button.getAttribute('aria-label') || '')
            || [...button.querySelectorAll('i.google-symbols, .google-symbols, .material-icons, .material-symbols-outlined')]
              .some((icon) => (icon.textContent || '').trim() === 'arrow_forward'));
          return {
            onProject: true,
            uiReady: Boolean(editor && composerChip && generate),
            remaining: [],
          };
        }
        const roots = { startImage: swap.previousElementSibling, endImage: swap.nextElementSibling };
        return {
          onProject: true,
          uiReady: true,
          remaining: fields.filter((field) => roots[field]?.querySelector('img, video, [data-media-id]')),
        };
      })(${JSON.stringify(fields)}, ${JSON.stringify(expectedProjectId)})`,
        returnByValue: true
      });
      if (!verification.result?.value?.onProject) {
        throw bridgeError("PROJECT_MISMATCH", "Flow navigated away from the expected project.", false);
      }
      if (!verification.result?.value?.uiReady) {
        throw bridgeError("UI_NOT_READY", "Flow frame controls are not ready after clearing media.", true);
      }
      const remaining = verification.result.value.remaining ?? [];
      if (remaining.length > 0) {
        throw bridgeError("PREFLIGHT_FAILED", `Could not clear stale Flow frame bindings: ${remaining.join(", ")}.`, true);
      }
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function ensureDesktopViewport(_tab) {
    return;
  }
  async function bindRealtimeStartImage(tab, mediaId) {
    if (tab.id === void 0 || !mediaId) {
      throw bridgeError("INVALID_VALUE", "Start Frame requires an exact mediaId.", false);
    }
    clearModelProof();
    await ensureDesktopViewport(tab);
    const expectedProjectId = projectIdFromUrl(tab.url ?? "") ?? "";
    if (expectedProjectId && ((tab.url ?? "").includes("/edit/") || (tab.url ?? "").includes("/scene/"))) {
      const readyTab = await ensureFlowProjectComposerReady(tab, expectedProjectId);
      if (readyTab.id !== tab.id) throw bridgeError("PROJECT_MISMATCH", "Flow tab changed during start frame binding.", false);
      tab.url = readyTab.url;
    }
    await timeoutable(chrome.tabs.sendMessage(tab.id, {
      type: "FLOWGRAPH_SYNC_SUPPRESS_ECHO",
      field: "startImage",
      value: { mediaId }
    }), 2e3).catch(() => void 0);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (response.exceptionDetails) throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow DOM evaluation failed.", true);
      return response.result?.value;
    };
    const clickAt = (x, y) => cdpClickAt(target, x, y, randomClickHoldMs());
    let expectedAsbFp = "";
    let pickerVerifiedFps = [];
    const buildBoundExpr = (fp) => {
      const fps = verifiedFrameFps(expectedProjectId, mediaId, [fp, ...pickerVerifiedFps]);
      return `Boolean(((${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(mediaId)}, ${JSON.stringify(expectedProjectId)}, 'start', ${JSON.stringify(fps)}))?.ok)`;
    };
    let boundExpression = buildBoundExpr(expectedAsbFp);
    const isBound = () => evaluate(boundExpression);
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to bind start frame: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (await evaluate(boundExpression)) return { ok: true, mediaId };
      for (let esc = 0; esc < 4; esc += 1) {
        const hasPane = await evaluate(`Boolean([...document.querySelectorAll('.cdk-overlay-pane, .cdk-overlay-backdrop, [role="menu"][data-state="open"], .mat-mdc-menu-panel')].some((el) => el.getBoundingClientRect().width > 0))`).catch(() => false);
        if (!hasPane) break;
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 160));
      }
      let cachedRpcEntries;
      const bindViaStartSlotDialog = async () => {
        const res = await bindFrameSlotViaPicker({
          target,
          tab,
          expectedProjectId,
          slot: "start",
          mediaId,
          cachedRpcEntries,
          clearStaleEndOnModeSwitch: true
        });
        if (res.asbFps?.length) pickerVerifiedFps = res.asbFps;
        if (res.asbFp && res.asbFp !== expectedAsbFp) expectedAsbFp = res.asbFp;
        boundExpression = buildBoundExpr(expectedAsbFp);
        return res.ok;
      };
      let tileReady = Boolean((await evaluate(
        `(${FLOW_EXACT_TILE_READY_SRC})(${JSON.stringify(mediaId)})`
      ))?.ready);
      if (!tileReady && expectedProjectId) {
        try {
          const rpcRes = await timeoutable(runFlowBatchPageRpc({
            tabId: tab.id,
            rpcId: FLOW_BATCH_RPC.PROJECT_MEDIA,
            fReq: buildFlowProjectMediaRequest(expectedProjectId),
            maxText: 12e6
          }), 6e3);
          const rpcPayload = firstFlowBatchPayload(rpcRes.text, FLOW_BATCH_RPC.PROJECT_MEDIA);
          cachedRpcEntries = extractProviderProjectMediaIndex(rpcPayload, expectedProjectId);
          const rpcMatch = cachedRpcEntries.find((entry) => entry.mediaId.toLowerCase() === mediaId.toLowerCase());
          const rpcFp = asbFingerprint(rpcMatch?.thumbnailUrl || rpcMatch?.previewUrl || "") ?? "";
          if (rpcFp) {
            expectedAsbFp = rpcFp;
            boundExpression = buildBoundExpr(expectedAsbFp);
            if (await isBound()) return { ok: true, mediaId };
          }
          if (rpcMatch) {
            if (await bindViaStartSlotDialog() && await pollUntil(isBound, { timeoutMs: START_FRAME_BIND_VERIFY_TIMEOUT_MS })) {
              return { ok: true, mediaId };
            }
          }
        } catch {
        }
      }
      if (!tileReady) {
        tileReady = await pollUntil(async () => Boolean((await evaluate(
          `(${FLOW_EXACT_TILE_READY_SRC})(${JSON.stringify(mediaId)})`
        ))?.ready), { timeoutMs: cachedRpcEntries ? 3e3 : START_FRAME_TILE_READY_TIMEOUT_MS, intervalMs: 400 });
      }
      if (!tileReady) {
        if (await bindViaStartSlotDialog() && await pollUntil(isBound, { timeoutMs: START_FRAME_BIND_VERIFY_TIMEOUT_MS })) {
          return { ok: true, mediaId };
        }
        throw bridgeError("MEDIA_FAILED", `Exact source media ${mediaId} did not appear in the Flow grid.`, true);
      }
      const tile = await evaluate(
        `(${FLOW_SCROLL_TILE_CLEAR_OF_COMPOSER_SRC})(${JSON.stringify(mediaId)})`
      );
      if (!tile.ok || tile.x === void 0 || tile.y === void 0) {
        if (await bindViaStartSlotDialog() && await pollUntil(isBound, { timeoutMs: START_FRAME_BIND_VERIFY_TIMEOUT_MS })) {
          return { ok: true, mediaId };
        }
        throw bridgeError("MEDIA_FAILED", `Exact source media ${mediaId} was not found in Flow (${tile.reason ?? "unknown"}).`, true);
      }
      await pumpHiddenVirtualScrollFrame(target);
      await debuggerSendCommand(target, "Input.dispatchMouseEvent", { type: "mouseMoved", x: tile.x, y: tile.y });
      await new Promise((resolve) => setTimeout(resolve, 450));
      const more = await evaluate(
        `(${FLOW_FIND_TILE_MORE_BUTTON_SRC})(${JSON.stringify(mediaId)}, false)`
      );
      if (!more.ok) {
        if (await bindViaStartSlotDialog() && await pollUntil(() => evaluate(boundExpression), { timeoutMs: START_FRAME_BIND_VERIFY_TIMEOUT_MS })) {
          return { ok: true, mediaId };
        }
        throw bridgeError("MEDIA_FAILED", `Exact source media ${mediaId} menu was not available (${more.reason ?? "unknown"}).`, true);
      }
      if (!more.openedDirectly && more.x !== void 0 && more.y !== void 0) {
        await clickAt(more.x, more.y);
      }
      await new Promise((resolve) => setTimeout(resolve, 550));
      let animate = await evaluate(
        `(${FLOW_FIND_ANIMATE_MENU_ITEM_SRC})(false)`
      );
      if (!animate.ok && !more.openedDirectly) {
        const directMore = await evaluate(
          `(${FLOW_FIND_TILE_MORE_BUTTON_SRC})(${JSON.stringify(mediaId)}, true)`
        );
        if (directMore.ok) {
          await new Promise((resolve) => setTimeout(resolve, 450));
          animate = await evaluate(
            `(${FLOW_FIND_ANIMATE_MENU_ITEM_SRC})(false)`
          );
        }
      }
      for (let retry = 0; retry < 6 && !animate.ok; retry++) {
        await new Promise((r) => setTimeout(r, 200));
        animate = await evaluate(
          `(${FLOW_FIND_ANIMATE_MENU_ITEM_SRC})(false)`
        );
      }
      if (!animate.ok) {
        if (await bindViaStartSlotDialog() && await pollUntil(() => evaluate(boundExpression), { timeoutMs: START_FRAME_BIND_VERIFY_TIMEOUT_MS })) {
          return { ok: true, mediaId };
        }
        throw bridgeError("MEDIA_FAILED", `Flow Animate action was not found for ${mediaId}.`, true);
      }
      if (!animate.clickedDirectly && animate.x !== void 0 && animate.y !== void 0) {
        await clickAt(animate.x, animate.y);
        await new Promise((resolve) => setTimeout(resolve, 250));
        await evaluate(`(${FLOW_FIND_ANIMATE_MENU_ITEM_SRC})(true)`).catch(() => void 0);
      }
      if (await pollUntil(() => evaluate(boundExpression), { timeoutMs: 4500 })) {
        return { ok: true, mediaId };
      }
      if (await bindViaStartSlotDialog() && await pollUntil(isBound, { timeoutMs: START_FRAME_BIND_VERIFY_TIMEOUT_MS })) {
        return { ok: true, mediaId };
      }
      if (!await evaluate(boundExpression)) {
        throw bridgeError("MEDIA_FAILED", `Flow did not bind ${mediaId} as the composer Start Frame.`, true);
      }
      return { ok: true, mediaId };
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function bindRealtimeEndImage(tab, mediaId) {
    if (tab.id === void 0 || !mediaId) {
      throw bridgeError("INVALID_VALUE", "End Frame requires an exact mediaId.", false);
    }
    await ensureDesktopViewport(tab);
    const expectedProjectId = projectIdFromUrl(tab.url ?? "") ?? "";
    if (expectedProjectId && ((tab.url ?? "").includes("/edit/") || (tab.url ?? "").includes("/scene/"))) {
      const readyTab = await ensureFlowProjectComposerReady(tab, expectedProjectId);
      if (readyTab.id !== tab.id) throw bridgeError("PROJECT_MISMATCH", "Flow tab changed during end frame binding.", false);
      tab.url = readyTab.url;
    }
    await timeoutable(chrome.tabs.sendMessage(tab.id, {
      type: "FLOWGRAPH_SYNC_SUPPRESS_ECHO",
      field: "endImage",
      value: { mediaId }
    }), 2e3).catch(() => void 0);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (response.exceptionDetails) {
        throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow DOM evaluation failed.", true);
      }
      return response.result?.value;
    };
    const endBoundExpression = `Boolean(((${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(mediaId)}, ${JSON.stringify(expectedProjectId)}, 'end', ${JSON.stringify(verifiedFrameFps(expectedProjectId, mediaId))}))?.ok)`;
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to bind end frame: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (await evaluate(endBoundExpression)) return { ok: true, mediaId };
      const result = await bindFrameSlotViaPicker({
        target,
        tab,
        expectedProjectId,
        slot: "end",
        mediaId
      });
      if (!result.ok) {
        throw bridgeError(
          "MEDIA_FAILED",
          `Flow did not bind ${mediaId} as the End Frame (${result.reason ?? "unknown"}).`,
          true
        );
      }
      return { ok: true, mediaId };
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function bindFrameSlotViaPicker(options) {
    const {
      target,
      tab,
      expectedProjectId,
      slot,
      mediaId,
      requestId,
      clearStaleEndOnModeSwitch = false
    } = options;
    if (!expectedProjectId || !mediaId) {
      return { ok: false, reason: "missing-project-or-media-id" };
    }
    const normalizedId = mediaId.trim().toLowerCase();
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (response.exceptionDetails) {
        throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow DOM evaluation failed.", true);
      }
      return response.result?.value;
    };
    const sleep = async (ms) => {
      if (requestId !== void 0) {
        await waitWhileNotAborted(ms, requestId);
      } else {
        await new Promise((resolve) => setTimeout(resolve, ms));
      }
    };
    const clickAt = (x, y) => cdpClickAt(target, x, y, 70, requestId);
    const closeOverlays = async () => {
      for (let esc = 0; esc < 4; esc += 1) {
        const hasPane = await evaluate(`Boolean([...document.querySelectorAll('.cdk-overlay-pane, .cdk-overlay-backdrop, .mobile-overlay, [role="menu"][data-state="open"], .mat-mdc-menu-panel')].some((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }))`).catch(() => false);
        if (!hasPane) break;
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await sleep(160);
      }
    };
    let galleryRecoveryUsed = false;
    const ensureProjectGalleryRoute = async () => {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const currentPath = String(await evaluate("location.pathname").catch(() => ""));
        if (!currentPath) {
          await sleep(250);
          continue;
        }
        if (!currentPath.includes("/project/" + expectedProjectId)) {
          throw bridgeError("PROJECT_MISMATCH", "Flow project changed during frame binding.", false);
        }
        if (!currentPath.includes("/edit/") && !currentPath.includes("/scene/")) return;
        if (!galleryRecoveryUsed) {
          galleryRecoveryUsed = true;
          await debuggerSendCommand(target, "Page.navigate", { url: flowProjectUrlForTab(tab.url ?? "", expectedProjectId) });
          await ensureInputReachable(target);
          const deadline = Date.now() + 15e3;
          while (Date.now() < deadline) {
            await sleep(300);
            const ready = await evaluate(
              `location.pathname.includes('/project/' + ${JSON.stringify(expectedProjectId)}) && !location.pathname.includes('/edit/') && !location.pathname.includes('/scene/') && Boolean(document.querySelector('[data-slate-editor="true"][contenteditable="true"], .ProseMirror[contenteditable="true"], [role="textbox"][contenteditable="true"]'))`
            ).catch(() => false);
            if (ready) return;
          }
        }
        throw bridgeError("UI_NOT_READY", "Frame binding requires project gallery, not media editor.", true);
      }
    };
    let cachedRpcMediaIndex = options.cachedRpcEntries ?? null;
    const lookupProjectMediaViaRpc = async (forceRefresh = false) => {
      if (tab.id === void 0) return null;
      if (!cachedRpcMediaIndex || forceRefresh) {
        try {
          const response = await timeoutable(runFlowBatchPageRpc({
            tabId: tab.id,
            rpcId: FLOW_BATCH_RPC.PROJECT_MEDIA,
            fReq: buildFlowProjectMediaRequest(expectedProjectId),
            maxText: 12e6
          }), 8e3);
          const rpcPayload = firstFlowBatchPayload(response.text, FLOW_BATCH_RPC.PROJECT_MEDIA);
          cachedRpcMediaIndex = extractProviderProjectMediaIndex(rpcPayload, expectedProjectId);
        } catch {
          return null;
        }
      }
      const match = cachedRpcMediaIndex.find((entry) => entry.mediaId.toLowerCase() === normalizedId);
      if (!match) return null;
      return {
        found: true,
        title: String(match.prompt || "").trim(),
        thumbnail: match.thumbnailUrl || match.previewUrl || ""
      };
    };
    const readGalleryTile = () => evaluate(`((targetId) => {
    const attrMatches = (el) => {
      if (!el) return false;
      for (const key of ['data-media-id', 'data-asset-id', 'data-id']) {
        if (String(el.getAttribute?.(key) || '').toLowerCase() === targetId) return true;
      }
      return false;
    };
    const img = [...document.querySelectorAll('flow-image-tile img[data-media-id], flow-image-tile img, flow-tile-container img')]
      .find((x) => {
        if (attrMatches(x)) return true;
        const tileEl = x.closest('flow-image-tile, flow-tile-container');
        if (attrMatches(tileEl)) return true;
        const src = String(x.getAttribute('src') || x.currentSrc || x.src || '').toLowerCase();
        return Boolean(targetId && src.includes(targetId));
      });
    if (!img) return null;
    const tile = img.closest('flow-image-tile, flow-tile-container');
    const title = tile?.querySelector('button.footer-left[aria-label]')?.getAttribute('aria-label')
      || tile?.querySelector('button.footer-left')?.textContent?.trim()
      || (tile?.innerText || '').split('\\n').filter(Boolean).slice(1).join(' ').trim();
    const thumbnail = img.getAttribute('src') || img.currentSrc || img.src || '';
    return { found: true, title: String(title || '').trim(), thumbnail };
  })(${JSON.stringify(normalizedId)})`);
    await ensureProjectGalleryRoute();
    await closeOverlays();
    const resolveGalleryMeta = async (forceRpc = false) => {
      const domTile = await readGalleryTile().catch(() => null);
      if (domTile?.found && asbFingerprint(domTile.thumbnail)) {
        return { title: domTile.title, thumbnail: domTile.thumbnail };
      }
      const rpcTile = await lookupProjectMediaViaRpc(forceRpc);
      if (rpcTile?.found && asbFingerprint(rpcTile.thumbnail)) {
        return { title: domTile?.title || rpcTile.title, thumbnail: rpcTile.thumbnail };
      }
      if (!forceRpc) {
        const rpcFresh = await lookupProjectMediaViaRpc(true);
        if (rpcFresh?.found && asbFingerprint(rpcFresh.thumbnail)) {
          return { title: domTile?.title || rpcFresh.title, thumbnail: rpcFresh.thumbnail };
        }
      }
      return {
        title: domTile?.title || rpcTile?.title || "",
        thumbnail: domTile?.thumbnail || rpcTile?.thumbnail || ""
      };
    };
    let gallery = await resolveGalleryMeta(false);
    let currentFp = asbFingerprint(gallery.thumbnail) ?? "";
    if (!currentFp) {
      cachedRpcMediaIndex = null;
      await debuggerSendCommand(target, "Page.navigate", { url: flowProjectUrlForTab(tab.url ?? "", expectedProjectId) });
      await ensureInputReachable(target);
      const reloadDeadline = Date.now() + 15e3;
      let reloadTick = 0;
      while (Date.now() < reloadDeadline) {
        await sleep(350);
        reloadTick += 1;
        const domReady = await evaluate(`((targetId) => {
        const hasComposer = Boolean(document.querySelector('[data-slate-editor="true"][contenteditable="true"], .ProseMirror[contenteditable="true"], [role="textbox"][contenteditable="true"]'));
        if (!hasComposer) return false;
        const img = [...document.querySelectorAll('flow-image-tile img, flow-tile-container img')].find((x) => {
          const a = String(x.getAttribute('data-media-id') || '').toLowerCase();
          const pa = String(x.closest('flow-image-tile, flow-tile-container')?.getAttribute('data-media-id') || '').toLowerCase();
          return a === targetId || pa === targetId;
        });
        const src = img?.getAttribute('src') || img?.currentSrc || '';
        return Boolean(img && /\\/asb\\/[A-Za-z0-9_-]{20,}/.test(src));
      })(${JSON.stringify(normalizedId)})`).catch(() => false);
        if (domReady) break;
        if (reloadTick % 4 === 0) {
          const rpcCheck = await lookupProjectMediaViaRpc(true);
          if (rpcCheck?.found && asbFingerprint(rpcCheck.thumbnail)) break;
        }
      }
      cachedRpcMediaIndex = null;
      gallery = await resolveGalleryMeta(true);
      currentFp = asbFingerprint(gallery.thumbnail) ?? "";
    }
    let pickerFp = "";
    let staleDetailFps = [];
    let rpcFallbackFp = "";
    const verifiedFps = () => verifiedFrameFps(expectedProjectId, mediaId, [currentFp, pickerFp, rpcFallbackFp]);
    const verifyBound = () => evaluate(
      `(${FLOW_FRAME_BINDING_SRC})(${JSON.stringify(mediaId)}, ${JSON.stringify(expectedProjectId)}, ${JSON.stringify(slot)}, ${JSON.stringify(verifiedFps())})`
    );
    const inspectSlot = (which) => evaluate(`((which) => {
    const promptBox = document.querySelector('flow-prompt-box') || document;
    const swap = [...promptBox.querySelectorAll('button')].find((button) =>
      [...button.querySelectorAll('i.google-symbols, .google-symbols, i.material-icons, mat-icon, span')]
        .some((icon) => (icon.textContent || '').trim() === 'swap_horiz'));
    if (!swap) return { hasSwap: false, hasMedia: false };
    const slotRoot = which === 'end' ? swap.nextElementSibling : swap.previousElementSibling;
    if (!slotRoot) return { hasSwap: true, hasMedia: false, clickable: false };
    const hasMedia = Boolean(slotRoot.querySelector('img, video, [data-media-id]'));
    const btn = slotRoot.querySelector('button.empty-chip') || slotRoot.querySelector('button') || slotRoot;
    const rect = btn?.getBoundingClientRect();
    return {
      hasSwap: true,
      hasMedia,
      clickable: Boolean(btn && rect && rect.width > 0 && rect.height > 0),
      x: rect && rect.width > 0 ? rect.left + rect.width / 2 : undefined,
      y: rect && rect.height > 0 ? rect.top + rect.height / 2 : undefined,
    };
  })(${JSON.stringify(which)})`);
    let slotState = await inspectSlot(slot);
    let switchedToFramesMode = false;
    if (!slotState.hasSwap) {
      switchedToFramesMode = true;
      const settingsBtn = await evaluate(`(() => {
      const b = [...document.querySelectorAll('button.settings-trigger-button, button[data-testid="flow-settings"]')].find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.disabled;
      });
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, expanded: b.getAttribute('aria-expanded') === 'true' };
    })()`);
      if (settingsBtn) {
        if (!settingsBtn.expanded) {
          await clickAt(settingsBtn.x, settingsBtn.y);
          await sleep(350);
        }
        const videoToggle = await evaluate(`(() => {
        const panes = [...document.querySelectorAll('.cdk-overlay-pane,[role="dialog"],[role="menu"],.mobile-overlay')].filter((p) => p.getBoundingClientRect().width > 0);
        const btns = panes.flatMap((p) => [...p.querySelectorAll('flow-toggles button[role="radio"], button[role="radio"], button[role="tab"], button')]);
        const match = btns.find((b) => {
          const r = b.getBoundingClientRect();
          if (!r.width || !r.height || b.disabled) return false;
          const label = (b.querySelector('.toggle-text')?.textContent || b.innerText || '').replace(/\\s+/g, ' ').trim().replace(/^videocam\\s+/i, '');
          return /^video$/i.test(label);
        });
        if (!match) return null;
        const r = match.getBoundingClientRect();
        const active = match.getAttribute('aria-checked') === 'true' || match.getAttribute('aria-selected') === 'true'
          || match.getAttribute('aria-pressed') === 'true' || match.classList.contains('active')
          || match.classList.contains('selected') || Boolean(match.closest('mat-button-toggle')?.classList.contains('mat-button-toggle-checked'));
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, active };
      })()`);
        if (videoToggle && !videoToggle.active) {
          await clickAt(videoToggle.x, videoToggle.y);
          await sleep(350);
        }
        const framesToggle = await evaluate(`(() => {
        const panes = [...document.querySelectorAll('.cdk-overlay-pane,[role="dialog"],[role="menu"],.mobile-overlay')].filter((p) => p.getBoundingClientRect().width > 0);
        const btns = panes.flatMap((p) => [...p.querySelectorAll('flow-toggles button[role="radio"], button[role="radio"], button[role="tab"], button')]);
        const match = btns.find((b) => {
          const r = b.getBoundingClientRect();
          if (!r.width || !r.height || b.disabled) return false;
          const raw = (b.querySelector('.toggle-text')?.textContent || b.getAttribute('aria-label') || b.innerText || '').replace(/\\s+/g, ' ').trim();
          const label = raw.replace(/^(?:crop_free|photo_library|view_carousel)\\s+/i, '').trim();
          return /^(?:Khung h\xECnh|Frames)$/i.test(label);
        });
        if (!match) return null;
        const r = match.getBoundingClientRect();
        const active = match.getAttribute('aria-checked') === 'true' || match.getAttribute('aria-selected') === 'true'
          || match.getAttribute('aria-pressed') === 'true' || match.classList.contains('active')
          || match.classList.contains('selected') || Boolean(match.closest('mat-button-toggle')?.classList.contains('mat-button-toggle-checked'));
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, active };
      })()`);
        if (framesToggle && !framesToggle.active) {
          await clickAt(framesToggle.x, framesToggle.y);
          await sleep(300);
          await evaluate(`(() => {
          const panes = [...document.querySelectorAll('.cdk-overlay-pane,[role="dialog"],[role="menu"],.mobile-overlay')].filter((p) => p.getBoundingClientRect().width > 0);
          const match = panes.flatMap((p) => [...p.querySelectorAll('flow-toggles button[role="radio"], button[role="radio"], button[role="tab"], button')]).find((b) => {
            const raw = (b.querySelector('.toggle-text')?.textContent || b.getAttribute('aria-label') || b.innerText || '').replace(/\\s+/g, ' ').trim();
            const label = raw.replace(/^(?:crop_free|photo_library|view_carousel)\\s+/i, '').trim();
            return /^(?:Khung h\xECnh|Frames)$/i.test(label);
          });
          if (!match) return;
          const active = match.getAttribute('aria-checked') === 'true' || match.getAttribute('aria-selected') === 'true' || match.getAttribute('aria-pressed') === 'true';
          if (!active) match.click();
        })()`).catch(() => void 0);
          await sleep(250);
        }
        await closeOverlays();
        for (let wait = 0; wait < 14; wait += 1) {
          slotState = await inspectSlot(slot);
          if (slotState.hasSwap) break;
          await sleep(250);
        }
      }
    }
    if (!slotState.hasSwap) {
      return { ok: false, reason: "frames-mode-not-ready", asbFp: currentFp };
    }
    const clearFilledSlot = async (which) => {
      const cleared = await evaluate(`((which) => {
      const promptBox = document.querySelector('flow-prompt-box') || document;
      const swap = [...promptBox.querySelectorAll('button')].find((button) =>
        [...button.querySelectorAll('i.google-symbols, .google-symbols, i.material-icons, mat-icon, span')]
          .some((icon) => (icon.textContent || '').trim() === 'swap_horiz'));
      const root = which === 'end' ? swap?.nextElementSibling : swap?.previousElementSibling;
      if (!root?.querySelector('img, video, [data-media-id]')) return false;
      const btn = root.matches?.('button') ? root : root.querySelector('button');
      if (!btn) return false;
      btn.click();
      return true;
    })(${JSON.stringify(which)})`).catch(() => false);
      if (!cleared) return;
      for (let w = 0; w < 14; w += 1) {
        await sleep(160);
        const st = await inspectSlot(which);
        if (!st.hasMedia) break;
      }
    };
    if (switchedToFramesMode && clearStaleEndOnModeSwitch && slot === "start") {
      await clearFilledSlot("end");
    }
    if ((await verifyBound())?.ok) {
      return { ok: true, asbFp: currentFp };
    }
    slotState = await inspectSlot(slot);
    if (slotState.hasMedia) {
      await clearFilledSlot(slot);
      slotState = await inspectSlot(slot);
    }
    if (!slotState.clickable || slotState.x === void 0 || slotState.y === void 0) {
      return { ok: false, reason: `${slot}-slot-not-clickable`, asbFp: currentFp };
    }
    const pickerProbe = `(() => {
    ${FLOW_FRAME_PICKER_RESOLVER_JS}
    const root = findPickerRoot();
    if (!root) return null;
    const inputs = [...root.querySelectorAll(${JSON.stringify(FLOW_ASSET_PICKER_SEARCH_SELECTOR)})].filter(visible);
    const rows = findPickerRows(root).map((row) => {
      const imgs = [...row.querySelectorAll('img')];
      const urls = imgs.flatMap((i) => [i.currentSrc, i.src, i.getAttribute('data-src')]).filter(Boolean);
      const ids = [row.getAttribute('data-media-id'), ...imgs.map((i) => i.getAttribute('data-media-id'))].filter(Boolean);
      return { urls, ids };
    });
    return { search: inputs.length === 1, rows };
  })()`;
    const clickSlotTriggerDom = () => evaluate(`((which) => {
    const promptBox = document.querySelector('flow-prompt-box') || document;
    const swap = [...promptBox.querySelectorAll('button')].find((button) =>
      [...button.querySelectorAll('i.google-symbols, .google-symbols, i.material-icons, mat-icon, span')]
        .some((icon) => (icon.textContent || '').trim() === 'swap_horiz'));
    const root = which === 'end' ? swap?.nextElementSibling : swap?.previousElementSibling;
    const btn = root?.querySelector('button.empty-chip') || root?.querySelector('button') || root;
    if (!btn) return false;
    btn.click();
    return true;
  })(${JSON.stringify(slot)})`).catch(() => false);
    await clickAt(slotState.x, slotState.y);
    let picker = null;
    for (let ready = 0; ready < 24; ready += 1) {
      await sleep(200);
      picker = await evaluate(pickerProbe).catch(() => null);
      if (picker && (picker.rows.length > 0 || picker.search)) break;
      if (ready === 3 && !picker) {
        await clickSlotTriggerDom();
      } else if (ready === 8 && !picker) {
        const refreshed = await inspectSlot(slot);
        if (refreshed.clickable && refreshed.x !== void 0 && refreshed.y !== void 0) {
          await clickAt(refreshed.x, refreshed.y).catch(() => void 0);
        }
      }
    }
    if (!picker) {
      return { ok: false, reason: "frame-picker-not-mounted", asbFp: currentFp };
    }
    const resetPickerSearchAndScroll = async () => {
      const moved = await evaluate(`(() => {
      ${FLOW_FRAME_PICKER_RESOLVER_JS}
      const root = findPickerRoot();
      if (!root) return false;
      const inputs = [...root.querySelectorAll(${JSON.stringify(FLOW_ASSET_PICKER_SEARCH_SELECTOR)})].filter((x) => x instanceof HTMLInputElement && visible(x));
      for (const input of inputs) {
        if (input.value) {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '');
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      let scrolled = false;
      const scrollers = [...root.querySelectorAll('cdk-virtual-scroll-viewport,.cdk-virtual-scroll-viewport,[class*="scroll"]'), root]
        .filter((el) => el && el.scrollHeight > el.clientHeight + 8);
      for (const scroller of scrollers) {
        if (scroller.scrollTop > 0) {
          scroller.scrollTop = 0;
          scroller.dispatchEvent(new Event('scroll'));
          scrolled = true;
        }
      }
      return scrolled;
    })()`).catch(() => false);
      if (moved) await pumpHiddenVirtualScrollFrame(target);
    };
    const sanitizeSearchQuery = (rawTitle) => {
      const cleaned = rawTitle.replace(/\s+/g, " ").trim();
      if (!cleaned || /^(?:view details|xem chi tiết|chi tiết|details|info|thông tin)$/i.test(cleaned)) return "";
      return cleaned.slice(0, 48).trim();
    };
    let matched = false;
    let searched = false;
    let clearedAfterSearch = false;
    try {
      await resetPickerSearchAndScroll();
      for (let attempt = 0; attempt < 48; attempt += 1) {
        throwIfGenerationAborted(requestId);
        const onProject = await evaluate(`location.pathname.includes('/project/' + ${JSON.stringify(expectedProjectId)}) && !location.pathname.includes('/edit/')`).catch(() => false);
        if (!onProject) {
          throw bridgeError("PROJECT_MISMATCH", "Project changed during frame picker selection.", false);
        }
        if (!currentFp && attempt > 0 && attempt % 4 === 0) {
          const refreshed = await resolveGalleryMeta(true);
          if (refreshed.thumbnail) gallery.thumbnail = refreshed.thumbnail;
          if (!gallery.title && refreshed.title) gallery.title = refreshed.title;
          currentFp = asbFingerprint(gallery.thumbnail) ?? "";
        }
        const selection = await evaluate(
          `(${FLOW_FRAME_PICKER_SELECT_EXACT_SRC})(${JSON.stringify(normalizedId)}, ${JSON.stringify(currentFp)}, ${JSON.stringify(expectedProjectId)})`
        );
        if (selection.state === "ambiguous") {
          throw bridgeError("MEDIA_FAILED", "Multiple identical assets in Flow frame picker.", false);
        }
        if (selection.state === "selected") {
          staleDetailFps = selection.wasActive ? [] : (selection.priorDetailFps ?? []).filter((fp) => typeof fp === "string");
          matched = true;
          break;
        }
        picker = await evaluate(pickerProbe).catch(() => null);
        const searchQuery = sanitizeSearchQuery(gallery.title);
        if (!searched && attempt >= 3 && picker?.search && searchQuery) {
          searched = await evaluate(`((title) => {
          ${FLOW_FRAME_PICKER_RESOLVER_JS}
          const root = findPickerRoot();
          if (!root) return false;
          const inputs = [...root.querySelectorAll(${JSON.stringify(FLOW_ASSET_PICKER_SEARCH_SELECTOR)})].filter((x) => x instanceof HTMLInputElement && visible(x));
          if (inputs.length !== 1) return false;
          const input = inputs[0];
          input.focus();
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, title);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          return true;
        })(${JSON.stringify(searchQuery)})`).catch(() => false);
        } else if (searched && !clearedAfterSearch && (picker && picker.rows.length === 0 || attempt >= 10)) {
          clearedAfterSearch = true;
          await resetPickerSearchAndScroll();
        } else if ((!searchQuery || searched) && attempt >= 4 && attempt % 3 === 1) {
          const scrolled = await evaluate(`(() => {
          ${FLOW_FRAME_PICKER_RESOLVER_JS}
          const root = findPickerRoot();
          if (!root) return false;
          const candidates = [...root.querySelectorAll('cdk-virtual-scroll-viewport,.cdk-virtual-scroll-viewport,[class*="scroll"]'), root];
          const scroller = candidates.find((el) => el && el.scrollHeight > el.clientHeight + 8) || candidates[0];
          if (!scroller) return false;
          const before = scroller.scrollTop || 0;
          const step = Math.max(260, Math.floor((scroller.clientHeight || 320) * 0.7));
          scroller.scrollTop = before + step;
          if (scroller.scrollTop <= before && before > 0) scroller.scrollTop = 0;
          if (scroller.scrollTop !== before) {
            scroller.dispatchEvent(new Event('scroll'));
            return true;
          }
          return false;
        })()`).catch(() => false);
          if (scrolled) await pumpHiddenVirtualScrollFrame(target);
        }
        await sleep(280);
      }
      if (!matched) {
        return {
          ok: false,
          reason: `exact-frame-missing-from-picker(hasFp=${currentFp ? 1 : 0},rows=${picker?.rows.length ?? 0},searched=${searched ? 1 : 0})`,
          asbFp: currentFp
        };
      }
      let confirmAttempts = 0;
      let lastConfirmSettle = -10;
      let pendingReclicks = 0;
      let secondClickSent = false;
      let lastReadyFp = "";
      const staleArg = JSON.stringify(staleDetailFps);
      for (let settle = 0; settle < 28; settle += 1) {
        throwIfGenerationAborted(requestId);
        if ((await verifyBound())?.ok) break;
        const confirmState = await evaluate(
          `(${FLOW_FRAME_PICKER_CONFIRM_EXACT_SRC})(${JSON.stringify(normalizedId)}, ${JSON.stringify(currentFp)}, ${JSON.stringify(expectedProjectId)}, false, ${staleArg})`
        ).catch(() => ({ state: "closed" }));
        if (confirmState.state === "selection-pending") {
          lastReadyFp = "";
          if (pendingReclicks < 2 && (settle === 2 || settle === 6)) {
            pendingReclicks += 1;
            await evaluate(
              `(${FLOW_FRAME_PICKER_SELECT_EXACT_SRC})(${JSON.stringify(normalizedId)}, ${JSON.stringify(currentFp)}, ${JSON.stringify(expectedProjectId)})`
            ).catch(() => void 0);
            await pumpHiddenVirtualScrollFrame(target);
          }
          await sleep(200);
          continue;
        }
        if (confirmState.state === "ready" && confirmAttempts < 3 && settle - lastConfirmSettle >= 3) {
          const reportedFp = confirmState.detailFp;
          const freshFp = typeof reportedFp === "string" && reportedFp !== currentFp ? reportedFp : "";
          if (freshFp && !pickerFp) {
            if (freshFp !== lastReadyFp) {
              lastReadyFp = freshFp;
              await sleep(200);
              continue;
            }
            pickerFp = freshFp;
            rememberVerifiedFrameFps(expectedProjectId, mediaId, [freshFp]);
          }
          confirmAttempts += 1;
          lastConfirmSettle = settle;
          if (confirmAttempts === 2 && confirmState.x !== void 0 && confirmState.y !== void 0) {
            await clickAt(confirmState.x, confirmState.y).catch(() => void 0);
          } else {
            await evaluate(
              `(${FLOW_FRAME_PICKER_CONFIRM_EXACT_SRC})(${JSON.stringify(normalizedId)}, ${JSON.stringify(currentFp)}, ${JSON.stringify(expectedProjectId)}, true, ${staleArg})`
            ).catch(() => void 0);
          }
          if (confirmAttempts >= 2) await pumpHiddenVirtualScrollFrame(target);
          await sleep(250);
          continue;
        }
        if (confirmState.state === "no-confirm-button" && !secondClickSent && settle === 5) {
          secondClickSent = true;
          await evaluate(
            `(${FLOW_FRAME_PICKER_SELECT_EXACT_SRC})(${JSON.stringify(normalizedId)}, ${JSON.stringify(currentFp)}, ${JSON.stringify(expectedProjectId)})`
          ).catch(() => void 0);
        }
        await sleep(200);
      }
    } finally {
      await closeOverlays();
    }
    let finalCheck;
    await pollUntil(async () => {
      throwIfGenerationAborted(requestId);
      finalCheck = await verifyBound();
      return Boolean(finalCheck?.ok);
    }, { timeoutMs: Math.min(6e3, START_FRAME_BIND_VERIFY_TIMEOUT_MS), intervalMs: 250 });
    if (!finalCheck?.ok && finalCheck?.reason === "source-tile-missing") {
      const rpcTile = await lookupProjectMediaViaRpc(true).catch(() => null);
      const rpcFp = rpcTile?.found ? asbFingerprint(rpcTile.thumbnail) ?? "" : "";
      if (rpcFp && !verifiedFps().includes(rpcFp)) {
        rpcFallbackFp = rpcFp;
        finalCheck = await verifyBound();
        if (finalCheck?.ok) rememberVerifiedFrameFps(expectedProjectId, mediaId, [rpcFp]);
      }
    }
    if (finalCheck?.ok && pickerFp) {
      console.info("[FlowGraph] frame slot verified via picker-proven fresh /asb/ token", JSON.stringify({ slot, mediaId }));
    }
    return {
      ok: Boolean(finalCheck?.ok),
      reason: finalCheck?.reason,
      asbFp: currentFp,
      asbFps: verifiedFps()
    };
  }
  async function bindRealtimeVideoInput(tab, mediaId, mode) {
    if (tab.id === void 0 || !mediaId) {
      throw bridgeError("INVALID_VALUE", "Extend/Edit Video requires an exact mediaId.", false);
    }
    clearModelProof();
    const projectUrl = (tab.url ?? "").replace(/\/(?:edit|scene)\/[0-9a-zA-Z_-]+.*$/, "");
    await ensureDesktopViewport(tab);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (response.exceptionDetails) throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow DOM evaluation failed.", true);
      return response.result?.value;
    };
    const clickAt = (x, y) => cdpClickAt(target, x, y, randomClickHoldMs());
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to bind video input: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (mode === "Extend Forward") await debuggerSendCommand(target, "Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => void 0);
      const editUrl = `${projectUrl}/edit/${mediaId}`;
      const alreadyThere = String(await evaluate("location.href").catch(() => "")).includes(`/edit/${mediaId}`);
      if (!alreadyThere) {
        await debuggerSendCommand(target, "Page.navigate", { url: editUrl }).catch(() => {
        });
        if (mode === "Extend Forward") await debuggerSendCommand(target, "Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => void 0);
      }
      const isExtendMode = mode === "Extend Forward";
      const maxEditorWait = isExtendMode ? 16 : 60;
      for (let wait = 0; wait < maxEditorWait; wait += 1) {
        const ready = await evaluate(`(() => document.readyState === 'complete'
        && (location.href.includes(${JSON.stringify(`/edit/${mediaId}`)}) || location.href.includes('/scene/'))
        && (!!document.querySelector('button.settings-trigger-button')
          || Array.from(document.querySelectorAll('button')).some((b) => {
            const aria = (b.getAttribute('aria-label') || '').trim();
            return aria === 'Add clip' || aria === 'Th\xEAm \u0111o\u1EA1n video' || (b.innerText || '').trim() === 'add_2';
          })))()`).catch(() => false);
        if (ready) break;
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      let cachedAsbPrefix = "";
      const rightClickAt = async (x, y) => {
        await debuggerSendCommand(target, "Input.dispatchMouseEvent", { type: "mouseMoved", x, y }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
          type: "mousePressed",
          x,
          y,
          button: "right",
          buttons: 2,
          clickCount: 1
        }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 70));
        await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
          type: "mouseReleased",
          x,
          y,
          button: "right",
          buttons: 0,
          clickCount: 1
        }).catch(() => void 0);
      };
      const isSceneAddClipReady = () => evaluate(`location.href.includes('/scene/') && [...document.querySelectorAll('button')].some((b) => /^(Th\xEAm \u0111o\u1EA1n video|Add clip)$/i.test((b.getAttribute('aria-label') || '').trim()))`).catch(() => false);
      const openSceneViaGalleryForVideo = async () => {
        let targetAsbPrefix = cachedAsbPrefix;
        for (let w = 0; w < 36 && !targetAsbPrefix; w += 1) {
          const rawSrc = await evaluate(`(() => {
          const media = document.querySelector('flow-editor-history-step-video img, flow-video-editor video, flow-editor-history-step-video video');
          return media?.getAttribute('src') || media?.currentSrc || media?.src || '';
        })()`).catch(() => "");
          const fp = asbFingerprint(String(rawSrc || ""));
          if (fp) {
            targetAsbPrefix = fp.slice(0, 32);
            cachedAsbPrefix = targetAsbPrefix;
            break;
          }
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        if (!targetAsbPrefix) {
          console.warn("[FlowGraph] extend openScene: no-asb", JSON.stringify({ mediaId }));
          return { ok: false, diag: "no-asb" };
        }
        await debuggerSendCommand(target, "Page.navigate", { url: projectUrl }).catch(() => {
        });
        await debuggerSendCommand(target, "Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => void 0);
        let tileCenter = null;
        for (let wait = 0; wait < 40; wait += 1) {
          tileCenter = await evaluate(`((id, fpPrefix, clickVideoTab) => {
          if (document.readyState !== 'complete') return null;
          const byAttr = document.querySelector('[data-media-id="' + id + '"]');
          const byAsb = fpPrefix
            ? [...document.querySelectorAll('flow-video-tile')].find((tile) => {
                const srcs = [...tile.querySelectorAll('img, video')].map((m) => m.getAttribute('src') || m.currentSrc || m.src || '');
                return srcs.some((s) => s.includes('/asb/' + fpPrefix));
              })
            : null;
          const el = byAttr || byAsb;
          if (el) {
            const tile = el.closest('flow-video-tile, flow-tile-container') || el;
            tile.scrollIntoView({ block: 'center', inline: 'center' });
            const r = tile.getBoundingClientRect();
            return r.width > 0 && r.height > 0 ? { cx: r.left + r.width / 2, cy: r.top + r.height / 2 } : { cx: 300, cy: 300 };
          }
          if (clickVideoTab) {
            const videoTab = [...document.querySelectorAll('button')].find((b) => /videocam\\s+Video|\\bVideo$/i.test((b.innerText || '').replace(/\\s+/g, ' ').trim()));
            videoTab?.click();
          }
          return null;
        })(${JSON.stringify(mediaId)}, ${JSON.stringify(targetAsbPrefix)}, ${wait === 8})`).catch(() => null);
          if (tileCenter) break;
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        if (!tileCenter) {
          console.warn("[FlowGraph] extend openScene: tile not matched", JSON.stringify({ mediaId, hasAsb: Boolean(targetAsbPrefix) }));
          return { ok: false, diag: "no-gallery-tile" };
        }
        await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
          type: "mouseMoved",
          x: Math.round(tileCenter.cx),
          y: Math.round(tileCenter.cy)
        }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 300));
        const readAddScenePt = () => evaluate(`(() => {
        const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
        const item = [...document.querySelectorAll('[role="menu"] [role="menuitem"], .cdk-overlay-pane [role="menuitem"], .cdk-overlay-pane button')]
          .find((b) => /Th\xEAm v\xE0o c\u1EA3nh|Add to scene/i.test(clean(b.innerText)));
        if (!item) return null;
        const r = item.getBoundingClientRect();
        return r.width > 0 && r.height > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
      })()`).catch(() => null);
        const morePt = await evaluate(`((id, fpPrefix) => {
        const byAttr = document.querySelector('[data-media-id="' + id + '"]');
        const byAsb = fpPrefix
          ? [...document.querySelectorAll('flow-video-tile')].find((tile) => {
              const srcs = [...tile.querySelectorAll('img, video')].map((m) => m.getAttribute('src') || m.currentSrc || m.src || '');
              return srcs.some((s) => s.includes('/asb/' + fpPrefix));
            })
          : null;
        const el = byAttr || byAsb;
        const tile = el?.closest('flow-video-tile, flow-tile-container') || el?.parentElement;
        const btn = tile?.querySelector('button[aria-label*="Tu\u1EF3 ch\u1ECDn" i], button[aria-label*="T\xF9y ch\u1ECDn" i], button[aria-label*="More" i], button.mat-mdc-menu-trigger');
        if (!btn) return null;
        btn.click();
        const r = btn.getBoundingClientRect();
        return r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
      })(${JSON.stringify(mediaId)}, ${JSON.stringify(targetAsbPrefix)})`).catch(() => null);
        let addScenePt = null;
        if (morePt) {
          await new Promise((resolve) => setTimeout(resolve, 450));
          addScenePt = await readAddScenePt();
          if (!addScenePt) {
            await clickAt(morePt.x, morePt.y).catch(() => void 0);
            await new Promise((resolve) => setTimeout(resolve, 500));
            addScenePt = await readAddScenePt();
          }
        }
        if (!addScenePt) {
          await rightClickAt(Math.round(tileCenter.cx), Math.round(tileCenter.cy));
          await new Promise((resolve) => setTimeout(resolve, 500));
          addScenePt = await readAddScenePt();
        }
        if (!addScenePt) return { ok: false, diag: morePt ? "no-add-scene-item" : "no-more-btn" };
        const readNewScenePt = () => evaluate(`(() => {
        const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
        const sub = [...document.querySelectorAll('[role="menu"] [role="menuitem"], .cdk-overlay-pane [role="menuitem"], .cdk-overlay-pane button')]
          .find((b) => /C\u1EA3nh m\u1EDBi|New scene/i.test(clean(b.innerText)));
        if (!sub) return null;
        const r = sub.getBoundingClientRect();
        return r.width > 0 && r.height > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
      })()`).catch(() => null);
        let newScenePt = null;
        for (let subAttempt = 0; subAttempt < 3 && !newScenePt; subAttempt += 1) {
          const freshAdd = await readAddScenePt();
          const pt = freshAdd ?? addScenePt;
          await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
            type: "mouseMoved",
            x: Math.round(pt.x),
            y: Math.round(pt.y)
          }).catch(() => void 0);
          if (subAttempt === 0) {
            await evaluate(`(() => {
            const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
            const item = [...document.querySelectorAll('[role="menu"] [role="menuitem"], .cdk-overlay-pane [role="menuitem"], .cdk-overlay-pane button')]
              .find((b) => /Th\xEAm v\xE0o c\u1EA3nh|Add to scene/i.test(clean(b.innerText)));
            if (!item) return false;
            item.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }));
            item.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
            item.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
            return true;
          })()`).catch(() => false);
            await new Promise((resolve) => setTimeout(resolve, 450));
          } else if (subAttempt === 1) {
            await clickAt(pt.x, pt.y).catch(() => void 0);
            await new Promise((resolve) => setTimeout(resolve, 550));
          } else {
            await evaluate(`(() => {
            const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
            const item = [...document.querySelectorAll('[role="menu"] [role="menuitem"], .cdk-overlay-pane [role="menuitem"], .cdk-overlay-pane button')]
              .find((b) => /Th\xEAm v\xE0o c\u1EA3nh|Add to scene/i.test(clean(b.innerText)));
            item?.click();
            return Boolean(item);
          })()`).catch(() => false);
            await new Promise((resolve) => setTimeout(resolve, 550));
          }
          newScenePt = await readNewScenePt();
        }
        if (!newScenePt) {
          return { ok: false, diag: "no-new-scene-item" };
        }
        await clickAt(newScenePt.x, newScenePt.y).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 250));
        if (await readNewScenePt()) {
          await evaluate(`(() => {
          const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
          const sub = [...document.querySelectorAll('[role="menu"] [role="menuitem"], .cdk-overlay-pane [role="menuitem"], .cdk-overlay-pane button')]
            .find((b) => /C\u1EA3nh m\u1EDBi|New scene/i.test(clean(b.innerText)));
          sub?.click();
          return Boolean(sub);
        })()`).catch(() => false);
        }
        let clickedToast = false;
        for (let wait = 0; wait < 24; wait += 1) {
          if (await isSceneAddClipReady()) return { ok: true, diag: clickedToast ? "scene-ready-toast" : "scene-ready" };
          if (!clickedToast) {
            const toastPt = await evaluate(SCENE_BUILDER_TOAST_BUTTON_EXPRESSION).catch(() => null);
            if (toastPt) {
              clickedToast = true;
              await evaluate(`(() => {
              const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
              const btn = [...document.querySelectorAll('button, a[role="button"]')]
                .find((b) => /Chuy\u1EC3n sang Tr\xECnh d\u1EF1ng c\u1EA3nh|M\u1EDF trong Tr\xECnh d\u1EF1ng c\u1EA3nh|Go to Scene\\s*Builder|Open in Scene\\s*Builder|Go to scene/i.test(clean(b.innerText || b.getAttribute('aria-label') || '')));
              btn?.click();
              return Boolean(btn);
            })()`).catch(() => false);
              await new Promise((resolve) => setTimeout(resolve, 350));
              const enteredScene = await evaluate("location.href.includes('/scene/')").catch(() => false);
              if (!enteredScene) {
                await clickAt(toastPt.x, toastPt.y).catch(() => void 0);
              }
            }
          }
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        if (clickedToast) {
          for (let wait = 0; wait < 40; wait += 1) {
            if (await isSceneAddClipReady()) return { ok: true, diag: "scene-ready-toast" };
            await new Promise((resolve) => setTimeout(resolve, 250));
          }
        }
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        const sceneTabInfo = await evaluate(`(() => {
        const clean = (v) => (v || '').replace(/\\s+/g, ' ').trim();
        const sceneTab = [...document.querySelectorAll('button')].find((b) => /movie\\s+C\u1EA3nh|\\bC\u1EA3nh$|\\bScenes$/i.test(clean(b.innerText)));
        if (!sceneTab) return null;
        sceneTab.click();
        const r = sceneTab.getBoundingClientRect();
        return r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2, clicked: true } : null;
      })()`).catch(() => null);
        await new Promise((resolve) => setTimeout(resolve, 900));
        const findSceneTilePt = () => evaluate(`(() => {
        const direct = document.querySelector('flow-scene-tile');
        const byCard = direct || [...document.querySelectorAll('[role="group"], flow-tile-container, [aria-label*="Scene" i], [aria-label*="C\u1EA3nh" i]')].find((el) => {
          if (el.closest('nav, [role="navigation"], [role="menu"], .cdk-overlay-pane')) return false;
          const r = el.getBoundingClientRect();
          if (r.width < 120 || r.height < 80) return false;
          const label = ((el.getAttribute('aria-label') || '') + ' ' + (el.innerText || '')).replace(/\\s+/g, ' ').trim();
          return /Untitled Scene|L\u01B0\u1EDBt d\xF2ng th\u1EDDi gian|Scene\\s+\\d/i.test(label) || Boolean(el.querySelector('[role="slider"], input[type="range"]'));
        });
        if (!byCard) return null;
        byCard.click();
        const r = byCard.getBoundingClientRect();
        return r.width > 0 && r.height > 0 ? { x: r.left + Math.min(80, r.width / 2), y: r.top + Math.min(80, r.height / 2) } : null;
      })()`).catch(() => null);
        let tilePt = null;
        for (let wait = 0; wait < 16 && !tilePt; wait += 1) {
          if (wait === 4 && sceneTabInfo) {
            await clickAt(sceneTabInfo.x, sceneTabInfo.y).catch(() => void 0);
          }
          tilePt = await findSceneTilePt();
          if (!tilePt) await new Promise((resolve) => setTimeout(resolve, 250));
        }
        if (!tilePt) return { ok: false, diag: "scene-timeout" };
        for (let wait = 0; wait < 48; wait += 1) {
          if (await isSceneAddClipReady()) return { ok: true, diag: "scene-ready-tab" };
          if (wait === 6 || wait === 16) {
            const alreadyInScene = await evaluate("location.href.includes('/scene/')").catch(() => false);
            if (!alreadyInScene) {
              await clickAt(tilePt.x, tilePt.y).catch(() => void 0);
            }
          }
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        return { ok: false, diag: "scene-timeout" };
      };
      if (isExtendMode) await debuggerSendCommand(target, "Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => void 0);
      if (isExtendMode) {
        let engage = { ok: false, stage: "not-run", chip: "" };
        let gallerySceneAttempts = 0;
        let sceneDiag = "";
        for (let attempt = 0; attempt < EXTEND_ENGAGE_ATTEMPTS && !engage.ok; attempt += 1) {
          if (attempt > 0) {
            await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
            await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
            const onSceneNow = await evaluate(`location.href.includes('/scene/')`).catch(() => false);
            if (engage.stage === "no-add-button" && gallerySceneAttempts < 2 && !onSceneNow) {
              gallerySceneAttempts += 1;
              if (!cachedAsbPrefix && !await evaluate(`location.href.includes(${JSON.stringify(`/edit/${mediaId}`)})`).catch(() => false)) {
                await debuggerSendCommand(target, "Page.navigate", { url: editUrl }).catch(() => void 0);
                await new Promise((resolve) => setTimeout(resolve, 800));
              }
              const sceneRes = await openSceneViaGalleryForVideo().catch((e) => ({ ok: false, diag: String(e) }));
              sceneDiag = sceneRes.diag;
            } else if (engage.stage === "no-add-button" && !onSceneNow) {
              await debuggerSendCommand(target, "Page.navigate", { url: editUrl }).catch(() => void 0);
              for (let wait = 0; wait < 20; wait += 1) {
                const ready = await evaluate(`document.readyState === 'complete' && (location.href.includes(${JSON.stringify(`/edit/${mediaId}`)}) || location.href.includes('/scene/'))`).catch(() => false);
                if (ready) break;
                await new Promise((resolve) => setTimeout(resolve, 250));
              }
            }
            await new Promise((resolve) => setTimeout(resolve, 600));
          }
          engage = await evaluate(EXTEND_ENGAGE_EXPRESSION).catch((error) => ({ ok: false, stage: `eval:${error instanceof Error ? error.message : String(error)}`, chip: "", itemRect: null }));
          if (!engage.ok && engage.stage === "no-add-button" && gallerySceneAttempts < 2) {
            gallerySceneAttempts += 1;
            const sceneRes = await openSceneViaGalleryForVideo().catch((e) => ({ ok: false, diag: String(e) }));
            sceneDiag = sceneRes.diag;
            if (sceneRes.ok) {
              engage = await evaluate(EXTEND_ENGAGE_EXPRESSION).catch((error) => ({ ok: false, stage: `eval:${error instanceof Error ? error.message : String(error)}`, chip: "", itemRect: null }));
            }
          }
          if (!engage.ok && engage.stage === "chip-not-visible" && engage.itemRect) {
            await clickAt(engage.itemRect.x, engage.itemRect.y).catch(() => void 0);
            for (let wait = 0; wait < 12; wait += 1) {
              await new Promise((resolve) => setTimeout(resolve, 160));
              const chip = String(await evaluate(EXTEND_CHIP_TEXT_EXPRESSION).catch(() => "") ?? "");
              if (chip) {
                engage = { ok: true, stage: "cdp-click-engaged", chip };
                break;
              }
            }
          }
          console.info("[FlowGraph] extend engage", JSON.stringify({ attempt, ok: engage.ok, stage: engage.stage, chip: engage.chip, sceneDiag }));
        }
        if (!engage.ok) {
          const stageWithDiag = sceneDiag ? `${engage.stage}:${sceneDiag}` : engage.stage;
          throw bridgeError(
            "MEDIA_FAILED",
            `EXTEND_MODE_NOT_ENGAGED: Flow editor did not switch to Extend ("M\u1EDF r\u1ED9ng") mode after ${EXTEND_ENGAGE_ATTEMPTS} attempts (${stageWithDiag}), so nothing was submitted (refusing to send the prompt through the edit composer).`,
            false
          );
        }
      }
      const hereUrl = await evaluate("location.href");
      const projectId = projectIdFromUrl(projectUrl);
      const onScene = Boolean(projectId && hereUrl?.includes(`/project/${projectId}/scene/`));
      if (!hereUrl || !hereUrl.includes(`/edit/${mediaId}`) && !onScene) {
        throw bridgeError("MEDIA_FAILED", `Flow did not navigate to editor for video ${mediaId} (current: ${hereUrl}).`, true);
      }
      await ensureFlowContentScript(tab.id).catch(() => void 0);
      return { ok: true, mediaId };
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function bindRealtimeReferenceMedia(tab, values) {
    if (tab.id === void 0) {
      throw bridgeError("NO_FLOW_TAB", "No Google Flow tab is open.", false);
    }
    clearModelProof();
    const expectedProjectId = projectIdFromUrl(tab.url ?? "");
    const mediaIds = [...new Set(values.map((value) => value.mediaId.trim().toLowerCase()).filter(Boolean))];
    if (mediaIds.some((id) => chipReferenceIdentity("", id) !== id)) {
      throw bridgeError("INVALID_VALUE", "Reference Media requires valid exact UUIDs.", false);
    }
    if (!expectedProjectId) {
      throw bridgeError("PROJECT_MISMATCH", "Reference Media requires an exact Flow project.", false);
    }
    if (mediaIds.length === 0) {
      throw bridgeError("INVALID_VALUE", "Reference Media requires at least one exact mediaId.", false);
    }
    const readyTab = await ensureFlowProjectComposerReady(tab, expectedProjectId);
    if (readyTab.id !== tab.id) throw bridgeError("PROJECT_MISMATCH", "Flow tab changed during reference binding.", false);
    tab.url = readyTab.url;
    await timeoutable(chrome.tabs.sendMessage(tab.id, {
      type: "FLOWGRAPH_SYNC_SUPPRESS_ECHO",
      field: "referenceMedia",
      value: mediaIds.map((mediaId) => ({ mediaId }))
    }), 2e3).catch(() => void 0);
    await timeoutable(chrome.tabs.sendMessage(tab.id, {
      type: "FLOWGRAPH_SYNC_SUPPRESS_ECHO",
      field: "referenceMedia",
      value: mediaIds.map((mediaId) => ({ mediaId }))
    }), 2e3).catch(() => void 0);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (response.exceptionDetails) {
        throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow DOM evaluation failed.", true);
      }
      return response.result?.value;
    };
    const clickAt = (point) => cdpClickAt(target, point.x, point.y, randomClickHoldMs());
    let cachedRpcMediaIndex = null;
    const lookupProjectMediaViaRpc = async (id, forceRefresh = false) => {
      if (tab.id === void 0) return null;
      if (!cachedRpcMediaIndex || forceRefresh) {
        try {
          const response = await timeoutable(runFlowBatchPageRpc({
            tabId: tab.id,
            rpcId: FLOW_BATCH_RPC.PROJECT_MEDIA,
            fReq: buildFlowProjectMediaRequest(expectedProjectId),
            maxText: 12e6
          }), 8e3);
          const rpcPayload = firstFlowBatchPayload(response.text, FLOW_BATCH_RPC.PROJECT_MEDIA);
          cachedRpcMediaIndex = extractProviderProjectMediaIndex(rpcPayload, expectedProjectId);
        } catch {
          return null;
        }
      }
      const match = cachedRpcMediaIndex.find((entry) => entry.mediaId.toLowerCase() === id.toLowerCase());
      if (!match) return null;
      return {
        found: true,
        title: String(match.prompt || "").trim(),
        thumbnail: match.thumbnailUrl || match.previewUrl || ""
      };
    };
    const recordUnambiguousAsbFp = (id, rawUrlOrFp) => {
      const value = (rawUrlOrFp ?? "").trim();
      const fp = asbFingerprint(value) ?? (isAsbFingerprint(value) ? value : void 0);
      if (!fp) return;
      const targetLower = id.toLowerCase();
      const ownedByOtherInRpc = (cachedRpcMediaIndex ?? []).some((entry) => {
        if (entry.mediaId.toLowerCase() === targetLower) return false;
        return asbFingerprint(entry.thumbnailUrl || entry.previewUrl || "") === fp;
      });
      if (ownedByOtherInRpc) return;
      rememberVerifiedFrameFps(expectedProjectId, id, [fp]);
    };
    const readBoundReferenceIds = async () => {
      const buildPairs = () => buildReferenceAsbPairs({
        rpcEntries: cachedRpcMediaIndex ?? [],
        verifiedByMediaId: mediaIds.map((id) => ({
          mediaId: id,
          fps: verifiedFrameFps(expectedProjectId, id)
        }))
      });
      let ids = await evaluate(`(${FLOW_READ_REFERENCE_CHIP_IDS_SRC})(${JSON.stringify(buildPairs())})`) ?? [];
      if (ids.includes("__unverified__") && cachedRpcMediaIndex === null) {
        await lookupProjectMediaViaRpc(mediaIds[0], true);
        if (cachedRpcMediaIndex !== null) {
          ids = await evaluate(`(${FLOW_READ_REFERENCE_CHIP_IDS_SRC})(${JSON.stringify(buildPairs())})`) ?? [];
        }
      }
      return ids;
    };
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to sync reference media: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (JSON.stringify(await readBoundReferenceIds()) === JSON.stringify(mediaIds)) {
        return { ok: true, mediaIds };
      }
      let galleryRecoveryUsed = false;
      const ensureProjectGalleryRoute = async (recoveryBudgetMs = 15e3) => {
        for (let probeAttempt = 0; probeAttempt < 3; probeAttempt += 1) {
          let path;
          let evalErr;
          try {
            path = await evaluate("location.pathname");
          } catch (error) {
            evalErr = error;
          }
          if (evalErr !== void 0) {
            if (probeAttempt < 2) {
              await new Promise((resolve) => setTimeout(resolve, 250));
              continue;
            }
            throw evalErr;
          }
          const currentPath = String(path ?? "");
          if (!currentPath.includes("/project/" + expectedProjectId)) {
            throw bridgeError("PROJECT_MISMATCH", "Flow project changed during reference binding.", false);
          }
          if (!currentPath.includes("/edit/")) return;
          if (!galleryRecoveryUsed) {
            galleryRecoveryUsed = true;
            const projectUrl = flowProjectUrlForTab(tab.url ?? "", expectedProjectId);
            await debuggerSendCommand(target, "Page.navigate", { url: projectUrl });
            const deadline = Date.now() + recoveryBudgetMs;
            while (Date.now() < deadline) {
              await new Promise((resolve) => setTimeout(resolve, 300));
              const ready = await evaluate(
                `location.pathname.includes('/project/' + ${JSON.stringify(expectedProjectId)}) && !location.pathname.includes('/edit/') && Boolean(document.querySelector('[data-slate-editor="true"][contenteditable="true"], .ProseMirror[contenteditable="true"], [role="textbox"][contenteditable="true"]'))`
              ).catch(() => false);
              if (ready) return;
            }
          }
          throw bridgeError("UI_NOT_READY", "Reference binding requires project gallery, not media editor.", true);
        }
      };
      await ensureProjectGalleryRoute();
      const clearComponentChips = async () => {
        for (let attempt = 0; attempt < 12; attempt += 1) {
          const removed = await evaluate(`((projectId) => {
          if (!location.pathname.includes('/project/' + projectId)) {
            return { onProject: false, onEditor: false, removed: false };
          }
          if (location.pathname.includes('/edit/')) {
            return { onProject: true, onEditor: true, removed: false };
          }
          const editor = document.querySelector('[data-slate-editor="true"][contenteditable="true"]')
            || document.querySelector('.ProseMirror[contenteditable="true"]')
            || document.querySelector('[role="textbox"][contenteditable="true"]');
          if (!editor) return { onProject: true, removed: false };
          const editorRect = editor.getBoundingClientRect();
          const swap = [...document.querySelectorAll('button')].find((button) =>
            [...button.querySelectorAll('i.google-symbols, .google-symbols, i.material-icons')]
              .some((icon) => (icon.textContent || '').trim() === 'swap_horiz'));
          const frameRoots = [swap?.previousElementSibling, swap?.nextElementSibling].filter(Boolean);
          const button = [...document.querySelectorAll('button')]
            .find((candidate) => {
              if (frameRoots.some((root) => root.contains(candidate))) return false;
              const hasCancel = [...candidate.querySelectorAll('i.google-symbols, .google-symbols')]
                .some((icon) => (icon.textContent || '').trim() === 'cancel');
              const hasMedia = Boolean(candidate.querySelector('img, video, [data-media-id]'));
              const rect = candidate.getBoundingClientRect();
              return hasCancel && hasMedia && rect.width > 0 && rect.height > 0
                && rect.width <= 90 && rect.height <= 90
                && rect.bottom >= editorRect.top - 220 && rect.top <= editorRect.bottom + 80;
            });
          if (!button) return { onProject: true, onEditor: false, removed: false };
          button.click();
          return { onProject: true, onEditor: false, removed: true };
        })(${JSON.stringify(expectedProjectId)})`);
          if (!removed.onProject) {
            throw bridgeError("PROJECT_MISMATCH", "Flow navigated away while clearing Reference Media.", false);
          }
          if (removed.onEditor) {
            await ensureProjectGalleryRoute();
            continue;
          }
          if (!removed.removed) break;
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
        if ((await readBoundReferenceIds()).length > 0) {
          throw bridgeError("PREFLIGHT_FAILED", "Could not clear existing Flow Reference Media.", true);
        }
      };
      await clearComponentChips();
      const readGalleryTile = (id) => evaluate(`((id) => {
      const targetId = String(id || '').toLowerCase();
      const attrMatches = (el) => {
        if (!el) return false;
        for (const key of ['data-media-id', 'data-asset-id', 'data-id']) {
          if (String(el.getAttribute?.(key) || '').toLowerCase() === targetId) return true;
        }
        return false;
      };
      const img = [...document.querySelectorAll('flow-image-tile img[data-media-id], flow-image-tile img, flow-tile-container img')]
        .find((x) => {
          if (attrMatches(x)) return true;
          const tileEl = x.closest('flow-image-tile, flow-tile-container');
          if (attrMatches(tileEl)) return true;
          const src = String(x.getAttribute('src') || x.currentSrc || x.src || '').toLowerCase();
          return Boolean(targetId && src.includes(targetId));
        });
      if (!img) return null;
      const tile = img.closest('flow-image-tile, flow-tile-container');
      const title = tile?.querySelector('button.footer-left[aria-label]')?.getAttribute('aria-label')
        || tile?.querySelector('button.footer-left')?.textContent?.trim()
        || (tile?.innerText || '').split('\\n').filter(Boolean).slice(1).join(' ').trim();
      const thumbnail = img.getAttribute('src') || img.currentSrc || img.src || '';
      return { found: true, title: String(title || '').trim(), thumbnail };
    })(${JSON.stringify(id)})`);
      const waitGalleryTile = async (id, forceRpcRefresh = false) => {
        for (let i = 0; i < 4; i++) {
          await ensureProjectGalleryRoute();
          const tile = await readGalleryTile(id).catch(() => null);
          if (tile?.found && tile.thumbnail) {
            if (asbFingerprint(tile.thumbnail)) return tile;
            const viaRpcAsb = await lookupProjectMediaViaRpc(id, forceRpcRefresh || i === 3);
            if (viaRpcAsb?.found && asbFingerprint(viaRpcAsb.thumbnail)) return viaRpcAsb;
            if (i === 3) return tile;
          }
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
        const viaRpc = await lookupProjectMediaViaRpc(id, forceRpcRefresh);
        if (viaRpc?.found && asbFingerprint(viaRpc.thumbnail)) return viaRpc;
        const viaRpcFresh = await lookupProjectMediaViaRpc(id, true);
        if (viaRpcFresh?.found) return viaRpcFresh;
        return viaRpc;
      };
      let needsGalleryReload = false;
      for (const id of mediaIds) {
        const tile = await waitGalleryTile(id);
        if (!tile?.found || !asbFingerprint(tile.thumbnail)) {
          needsGalleryReload = true;
          break;
        }
      }
      if (needsGalleryReload) {
        cachedRpcMediaIndex = null;
        await debuggerSendCommand(target, "Page.navigate", { url: flowProjectUrlForTab(tab.url ?? "", expectedProjectId) });
        const reloadDeadline = Date.now() + 15e3;
        let reloadTick = 0;
        while (Date.now() < reloadDeadline) {
          await new Promise((resolve) => setTimeout(resolve, 350));
          reloadTick += 1;
          const readyNow = await evaluate(`((ids) => {
          const hasComposer = Boolean(document.querySelector('[data-slate-editor="true"][contenteditable="true"], .ProseMirror[contenteditable="true"], [role="textbox"][contenteditable="true"]'));
          if (!hasComposer) return false;
          return ids.every((id) => {
            const low = String(id || '').toLowerCase();
            const img = [...document.querySelectorAll('flow-image-tile img, flow-tile-container img')].find((x) => {
              const a = String(x.getAttribute('data-media-id') || '').toLowerCase();
              const pa = String(x.closest('flow-image-tile, flow-tile-container')?.getAttribute('data-media-id') || '').toLowerCase();
              return a === low || pa === low;
            });
            const src = img?.getAttribute('src') || img?.currentSrc || '';
            return Boolean(img && /\\/asb\\/[A-Za-z0-9_-]{20,}/.test(src));
          });
        })(${JSON.stringify(mediaIds)})`).catch(() => false);
          if (readyNow) break;
          if (reloadTick % 4 === 0) {
            cachedRpcMediaIndex = null;
            let allViaRpc = true;
            for (const id of mediaIds) {
              const rpcEntry = await lookupProjectMediaViaRpc(id, false);
              if (!rpcEntry?.found || !asbFingerprint(rpcEntry.thumbnail)) {
                allViaRpc = false;
                break;
              }
            }
            if (allViaRpc) break;
          }
        }
        cachedRpcMediaIndex = null;
      }
      const referenceAddExpression = `(() => {
      const buttons = [...document.querySelectorAll('button')].filter(b => {
        const r=b.getBoundingClientRect(); const style=getComputedStyle(b);
        return r.width>0 && r.height>0 && style.visibility!=='hidden' && !b.disabled;
      });
      const matches=buttons.filter(b=>b.matches('.add-menu-trigger,[data-testid="add-ingredients"]') ||
        /^(Add ingredients to the prompt box|Th\xEAm th\xE0nh ph\u1EA7n v\xE0o \xF4 nh\u1EADp c\xE2u l\u1EC7nh)$/i.test(b.getAttribute('aria-label')||''));
      if(matches.length!==1)return null;
      const r=matches[0].getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2};
    })()`;
      const waitControl = async (expression, attempts = 40) => {
        for (let i = 0; i < attempts; i++) {
          const onProject = await evaluate(`location.pathname.includes('/project/'+${JSON.stringify(expectedProjectId)})`).catch(() => false);
          if (!onProject) throw bridgeError("PROJECT_MISMATCH", "Flow project changed during reference binding.", false);
          const value = await evaluate(expression).catch(() => null);
          if (value) return value;
          await new Promise((resolve) => setTimeout(resolve, 280));
        }
        return null;
      };
      const unblockComposerExpression = `(() => {
      const backBtn = document.querySelector('flow-agent-panel button[aria-label="Quay l\u1EA1i"], flow-agent-panel button[aria-label="Back"]');
      if (backBtn && backBtn.getBoundingClientRect().width > 0) backBtn.click();
      const closeBtn = [...document.querySelectorAll('flow-agent-panel button')].find((b) => /right_panel_close/i.test(b.innerText || '') || /^(\u0111\xF3ng|close)$/i.test((b.getAttribute('aria-label') || '').trim()));
      if (closeBtn && closeBtn.getBoundingClientRect().width > 0) closeBtn.click();
      return true;
    })()`;
      await evaluate(unblockComposerExpression).catch(() => false);
      const settingsExpression = `(() => {
        const ed=document.querySelector('[data-slate-editor="true"][contenteditable="true"],.ProseMirror[contenteditable="true"],[role="textbox"][contenteditable="true"]');
        if(!ed)return null;
        const buttons=[...document.querySelectorAll('button')].filter(b=>{
          const r=b.getBoundingClientRect();
          return r.width>8&&r.height>8&&!b.disabled&&getComputedStyle(b).visibility!=='hidden'&&
            (b.matches('.settings-trigger-button,[data-testid="flow-settings"]')||/^(Settings trigger|Settings|C\xE0i \u0111\u1EB7t|\u0110i\u1EC1u ki\u1EC7n k\xEDch ho\u1EA1t c\xE0i \u0111\u1EB7t)$/i.test(b.getAttribute('aria-label')||''));
        });
        if(!buttons.length)return null;
        // Several Settings buttons can exist (agent panel, hidden editors); use the one nearest the composer.
        const er=ed.getBoundingClientRect(),ex=er.x+er.width/2,ey=er.y+er.height/2;
        const b=buttons.length===1?buttons[0]:buttons.map(x=>{const r=x.getBoundingClientRect();return {x,d:Math.hypot(r.x+r.width/2-ex,r.y+r.height/2-ey)}}).sort((a,c)=>a.d-c.d)[0].x;
        const r=b.getBoundingClientRect();
        return {x:r.x+r.width/2,y:r.y+r.height/2,expanded:b.getAttribute('aria-expanded')==='true'};
      })()`;
      let referenceAddReady = await waitControl(referenceAddExpression);
      let settings = null;
      if (!referenceAddReady) {
        settings = await waitControl(settingsExpression);
        if (!settings) {
          for (let esc = 0; esc < 2; esc++) {
            await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
            await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
          }
          cachedRpcMediaIndex = null;
          await debuggerSendCommand(target, "Page.navigate", { url: flowProjectUrlForTab(tab.url ?? "", expectedProjectId) }).catch(() => void 0);
          const hydrateDeadline = Date.now() + 25e3;
          while (Date.now() < hydrateDeadline) {
            await new Promise((resolve) => setTimeout(resolve, 400));
            const hydrated = await evaluate(`document.readyState==='complete'&&Boolean(document.querySelector('[data-slate-editor="true"][contenteditable="true"],.ProseMirror[contenteditable="true"],[role="textbox"][contenteditable="true"]'))`).catch(() => false);
            if (hydrated) break;
          }
          await evaluate(unblockComposerExpression).catch(() => false);
          referenceAddReady = await waitControl(referenceAddExpression);
          if (!referenceAddReady) settings = await waitControl(settingsExpression);
        }
      }
      if (!referenceAddReady) {
        if (!settings) throw bridgeError("UI_NOT_READY", "Flow Settings cannot enable Components mode: composer controls did not hydrate.", true);
        const componentsExpression = `(() => {
        const panes=[...document.querySelectorAll('.cdk-overlay-pane,[role="dialog"],[role="menu"],.mobile-overlay')].filter(p=>p.getBoundingClientRect().width>0);
        const controls=[...new Set(panes.flatMap(p=>[...p.querySelectorAll('button,[role="switch"],[role="radio"],[role="tab"],[role="checkbox"]')]))];
        const matches=controls.filter(b=>{
          const r=b.getBoundingClientRect();
          const raw=(b.getAttribute('aria-label')||b.innerText||'').replace(/\\s+/g,' ').trim();
          const label=raw.replace(/^(?:chrome_extension|extension|widgets|category|view_module|crop_free)\\s+/i,'').trim();
          return r.width&&r.height&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&
            (/^(Th\xE0nh ph\u1EA7n|Components|Ingredients)$/i.test(label)||b.matches('[data-testid="components-mode"]'));
        });
        if(matches.length!==1)return null;
        const b=matches[0],r=b.getBoundingClientRect(),toggle=b.closest('mat-button-toggle');
        return {x:r.x+r.width/2,y:r.y+r.height/2,active:b.getAttribute('aria-checked')==='true'||b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-pressed')==='true'||b.matches('.active,.selected,:checked')||Boolean(b.querySelector('input:checked'))||Boolean(toggle?.classList.contains('mat-button-toggle-checked'))};
      })()`;
        let components = await evaluate(componentsExpression);
        if (!components && !settings.expanded) {
          await evaluate(`(() => {document.querySelector('[data-slate-editor="true"][contenteditable="true"],.ProseMirror[contenteditable="true"],[role="textbox"][contenteditable="true"]')?.focus({preventScroll:true});return true})()`);
          await clickAt(settings);
        }
        components = components ?? await waitControl(componentsExpression, 24);
        if (!components) throw bridgeError("UI_NOT_READY", "Flow Components mode option was not visible.", true);
        if (!components.active) await clickAt(components);
        for (let esc = 0; esc < 4; esc++) {
          const hasPane = await evaluate(`Boolean([...document.querySelectorAll('.cdk-overlay-pane,.mobile-overlay')].some(p=>p.getBoundingClientRect().width>0))`).catch(() => false);
          if (!hasPane) break;
          await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
          await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
          await new Promise((resolve) => setTimeout(resolve, 180));
        }
        referenceAddReady = await waitControl(referenceAddExpression);
        if (!referenceAddReady) throw bridgeError("UI_NOT_READY", "Flow did not activate Components picker.", true);
        const promotedRefs = await readBoundReferenceIds();
        if (JSON.stringify(promotedRefs) === JSON.stringify(mediaIds)) {
          return { ok: true, mediaIds };
        }
        if (promotedRefs.length > 0) {
          await clearComponentChips();
        }
      }
      for (const [index, mediaId] of mediaIds.entries()) {
        if (index > 0) {
          await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
          await new Promise((resolve) => setTimeout(resolve, 240));
        }
        const galleryTile = await waitGalleryTile(mediaId, needsGalleryReload);
        recordUnambiguousAsbFp(mediaId, galleryTile?.thumbnail);
        const gallery = {
          title: galleryTile?.title || "",
          thumbnail: galleryTile?.thumbnail || ""
        };
        const tryBindReferenceFromGalleryTile = async () => {
          const expectedPrefix = JSON.stringify(mediaIds.slice(0, index + 1));
          const tileFp = asbFingerprint(gallery.thumbnail) ?? verifiedFrameFps(expectedProjectId, mediaId)[0] ?? "";
          const dismissOverlays = async () => {
            for (let esc = 0; esc < 3; esc += 1) {
              const openCount = await evaluate(
                `[...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"], .mat-mdc-menu-panel')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; }).length`
              ).catch(() => 0);
              if (!openCount) break;
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
              await new Promise((resolve) => setTimeout(resolve, 140));
            }
          };
          await dismissOverlays();
          const locateTile = () => evaluate(
            `(${FLOW_SCROLL_TILE_CLEAR_OF_COMPOSER_SRC})(${JSON.stringify(mediaId)}, ${JSON.stringify(tileFp)})`
          ).catch(() => void 0);
          let mediaCenter = await locateTile();
          if (!mediaCenter?.ok) {
            for (let step = 0; step < 14 && !mediaCenter?.ok; step += 1) {
              const scrolled = await evaluate(
                `(${FLOW_SCROLL_GALLERY_STEP_SRC})('down')`
              ).catch(() => void 0);
              await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
              await new Promise((resolve) => setTimeout(resolve, 160));
              mediaCenter = await locateTile();
              if (mediaCenter?.ok || !scrolled?.moved || scrolled?.atBottom) break;
            }
          }
          if (!mediaCenter?.ok) {
            const resetTop = await evaluate(
              `(${FLOW_SCROLL_GALLERY_STEP_SRC})('top')`
            ).catch(() => void 0);
            if (resetTop?.moved) {
              await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
              await new Promise((resolve) => setTimeout(resolve, 160));
              mediaCenter = await locateTile();
              for (let step = 0; step < 6 && !mediaCenter?.ok; step += 1) {
                const scrolled = await evaluate(
                  `(${FLOW_SCROLL_GALLERY_STEP_SRC})('down')`
                ).catch(() => void 0);
                await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
                await new Promise((resolve) => setTimeout(resolve, 160));
                mediaCenter = await locateTile();
                if (mediaCenter?.ok || !scrolled?.moved || scrolled?.atBottom) break;
              }
            }
          }
          if (!mediaCenter?.ok || mediaCenter.x === void 0 || mediaCenter.y === void 0) {
            return false;
          }
          const mountedTile = await readGalleryTile(mediaId).catch(() => null);
          if (mountedTile?.thumbnail) {
            gallery.thumbnail = mountedTile.thumbnail;
            recordUnambiguousAsbFp(mediaId, mountedTile.thumbnail);
          }
          const liveFp = asbFingerprint(gallery.thumbnail) ?? tileFp;
          await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
          await debuggerSendCommand(target, "Input.dispatchMouseEvent", {
            type: "mouseMoved",
            x: mediaCenter.x,
            y: mediaCenter.y
          }).catch(() => void 0);
          await new Promise((resolve) => setTimeout(resolve, 260));
          const moreVert = await evaluate(
            `(${FLOW_FIND_TILE_MORE_BUTTON_SRC})(${JSON.stringify(mediaId)}, false, ${JSON.stringify(liveFp)})`
          ).catch(() => void 0);
          if (!moreVert?.ok) return false;
          if (!moreVert.openedDirectly && moreVert.x !== void 0 && moreVert.y !== void 0) {
            await clickAt({ x: moreVert.x, y: moreVert.y });
          }
          let addItem;
          for (let tick = 0; tick < 8; tick += 1) {
            await new Promise((resolve) => setTimeout(resolve, tick === 0 ? 220 : 140));
            if (tick === 2) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
            addItem = await evaluate(
              `(${FLOW_FIND_ADD_TO_PROMPT_MENU_ITEM_SRC})(false)`
            ).catch(() => void 0);
            if (addItem?.ok) break;
            if (tick === 2 && !moreVert.openedDirectly) {
              await evaluate(
                `(${FLOW_FIND_TILE_MORE_BUTTON_SRC})(${JSON.stringify(mediaId)}, true, ${JSON.stringify(liveFp)})`
              ).catch(() => void 0);
            }
          }
          if (!addItem?.ok) {
            await dismissOverlays();
            return false;
          }
          if (!addItem.clickedDirectly && addItem.x !== void 0 && addItem.y !== void 0) {
            await clickAt({ x: addItem.x, y: addItem.y });
            await new Promise((resolve) => setTimeout(resolve, 180));
            await evaluate(
              `(${FLOW_FIND_ADD_TO_PROMPT_MENU_ITEM_SRC})(true)`
            ).catch(() => void 0);
          }
          let refreshedRpc = false;
          let lastFastApplied = [];
          for (let wait = 0; wait < 16; wait += 1) {
            if (wait === 2 || wait === 7) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
            const onEditNow = await evaluate(`location.pathname.includes('/edit/')`).catch(() => false);
            if (onEditNow) {
              await ensureProjectGalleryRoute();
              return false;
            }
            lastFastApplied = await readBoundReferenceIds();
            if (JSON.stringify(lastFastApplied) === expectedPrefix) {
              await dismissOverlays();
              return true;
            }
            if (lastFastApplied.includes("__unverified__") && !refreshedRpc) {
              refreshedRpc = true;
              await lookupProjectMediaViaRpc(mediaId, true);
              lastFastApplied = await readBoundReferenceIds();
              if (JSON.stringify(lastFastApplied) === expectedPrefix) {
                await dismissOverlays();
                return true;
              }
            }
            await new Promise((resolve) => setTimeout(resolve, 180));
          }
          await dismissOverlays();
          if (lastFastApplied.length > index && JSON.stringify(lastFastApplied) !== expectedPrefix) {
            for (let rem = lastFastApplied.length - 1; rem >= index; rem -= 1) {
              await evaluate(`((slotIdx) => {
              const chips = [...document.querySelectorAll('flow-image-ingredient-chip button.chip-container, button.chip-container[aria-label="Ingredient"], button.chip-container[aria-label="Th\xE0nh ph\u1EA7n"], button.chip-container[aria-label="Th\xE0nh ph\u1EA7n t\u1EA1o h\xECnh \u1EA3nh"]')]
                .filter((b) => !b.closest('.cdk-overlay-pane, .mobile-overlay, .frame-trigger') && b.getBoundingClientRect().width > 0);
              const targetChip = chips[slotIdx];
              if (!targetChip) return false;
              const cancelIcon = [...targetChip.querySelectorAll('i.google-symbols, .google-symbols')].find((i) => (i.textContent || '').trim() === 'cancel');
              const removeBtn = cancelIcon?.closest('button') || targetChip;
              removeBtn.click();
              return true;
            })(${rem})`).catch(() => false);
              await new Promise((resolve) => setTimeout(resolve, 220));
            }
          }
          return false;
        };
        if (await tryBindReferenceFromGalleryTile()) {
          continue;
        }
        const pickerRootSelector = '.cdk-overlay-pane flow-add-menu-popover-content, .mobile-overlay[aria-label="Add assets to the project"]';
        const searchSelector = 'input.search-input,input[aria-label*="Search" i],input[placeholder*="Search" i],input[placeholder*="assets" i],input[placeholder*="T\xECm ki\u1EBFm" i],input[type="search"],input[role="searchbox"],.search-input input';
        const resolvePickerRootJs = `
        const isExiting=e=>{
          let cur=e;
          for(let d=0;d<8&&cur&&cur!==document.body;d+=1){
            const cls=String(cur.className||'');
            if(cls.includes('exit-animation')||cls.includes('ng-animating-leave'))return true;
            const st=getComputedStyle(cur);
            if(st.pointerEvents==='none'||parseFloat(st.opacity||'1')<=0.05)return true;
            cur=cur.parentElement;
          }
          return false;
        };
        const visible=e=>{if(!e||!e.isConnected)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&!isExiting(e)};
        const findPickerRoot=()=>{
          const primary=[...document.querySelectorAll(${JSON.stringify(pickerRootSelector)})].filter(visible);
          if(primary.length)return primary.find(p=>!primary.some(other=>other!==p&&p.contains(other)))||primary[0];
          const panes=[...document.querySelectorAll('.cdk-overlay-pane,[role="dialog"],[role="menu"],[popover]')].filter(p=>visible(p)&&p.getBoundingClientRect().width>=240);
          const byPane=panes.find(p=>
            p.querySelector('flow-add-menu-asset-item')
            || [...p.querySelectorAll(${JSON.stringify(searchSelector)})].some(visible)
            || [...p.querySelectorAll('button')].some(b=>visible(b)&&/^(Th\xEAm v\xE0o c\xE2u l\u1EC7nh|Add to prompt)$/i.test((b.innerText||'').trim()))
          );
          if(byPane)return byPane;
          // Fallback independent of wrapper class/role: anchor on the picker's confirm button
          // ("Th\xEAm v\xE0o c\xE2u l\u1EC7nh" / "Add to prompt") or its "T\xECm ki\u1EBFm th\xE0nh ph\u1EA7n" input and walk
          // up to the floating overlay container that holds both the search box and thumbnail rows.
          const confirmBtn=[...document.querySelectorAll('button')].find(b=>visible(b)&&/^(Th\xEAm v\xE0o c\xE2u l\u1EC7nh|Add to prompt)$/i.test((b.innerText||'').trim()));
          const pickerInput=[...document.querySelectorAll('input')].find(i=>visible(i)&&/t\xECm ki\u1EBFm th\xE0nh ph\u1EA7n|search ingredients|search assets/i.test((i.placeholder||'')+' '+(i.getAttribute('aria-label')||'')));
          const anchor=confirmBtn||pickerInput;
          if(!anchor)return null;
          let cur=anchor.parentElement, best=null;
          for(let d=0;d<12&&cur&&cur!==document.body;d+=1){
            const r=cur.getBoundingClientRect();
            if(r.width>=window.innerWidth*0.96&&r.height>=window.innerHeight*0.96)break;
            if(r.width>=240&&r.height>=180&&(cur.querySelectorAll('img').length>0||cur.querySelector('input'))){
              best=cur;
              if((!confirmBtn||cur.contains(confirmBtn))&&(!pickerInput||cur.contains(pickerInput))&&cur.querySelectorAll('img').length>=2)return cur;
            }
            cur=cur.parentElement;
          }
          return best;
        };
        const findPickerRows=(root)=>{
          const native=[...root.querySelectorAll('flow-add-menu-asset-item')];
          if(native.length)return native;
          return [...root.querySelectorAll('[role="option"],[role="listitem"],li,button,div[tabindex]')].filter(el=>{
            const imgs=[...el.querySelectorAll('img')];
            if(imgs.length!==1)return false;
            const r=el.getBoundingClientRect();
            return r.width>0&&r.height>0&&r.height<=140&&!el.querySelector('video');
          });
        };
      `;
        const pickerProbe = `(() => {
        ${resolvePickerRootJs}
        const root=findPickerRoot();
        if(!root)return null;
        const inputs=[...root.querySelectorAll(${JSON.stringify(searchSelector)})].filter(visible);
        const rows=findPickerRows(root).map(row=>{
          const imgs=[...row.querySelectorAll('img')];
          const urls=imgs.flatMap(i=>[i.currentSrc,i.src,i.getAttribute('data-src')]).filter(Boolean);
          const ids=[row.getAttribute('data-media-id'),...imgs.map(i=>i.getAttribute('data-media-id'))].filter(Boolean);
          return {urls,ids};
        });
        return {search:inputs.length===1,rows};
      })()`;
        const expected = JSON.stringify(mediaIds.slice(0, index + 1));
        let directCommit = false;
        let confirmClicked = false;
        let lastApplied = [];
        let lastClickMode = "none";
        let lastConfirmState = "init";
        for (let bindAttempt = 0; bindAttempt < 2 && !directCommit && !confirmClicked; bindAttempt += 1) {
          if (bindAttempt > 0) {
            for (let esc = 0; esc < 3; esc += 1) {
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
              await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
              await new Promise((resolve) => setTimeout(resolve, 160));
            }
            await ensureProjectGalleryRoute();
            await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
            await new Promise((resolve) => setTimeout(resolve, 240));
            if (JSON.stringify(await readBoundReferenceIds()) === expected) {
              directCommit = true;
              break;
            }
          }
          let picker = await evaluate(pickerProbe);
          for (let openAttempt = 0; openAttempt < 3 && !picker; openAttempt++) {
            if (openAttempt > 0) {
              for (let esc = 0; esc < 2; esc++) {
                await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
                await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
                await new Promise((resolve) => setTimeout(resolve, 180));
              }
              await new Promise((resolve) => setTimeout(resolve, 600 * openAttempt));
            }
            const trigger = await waitControl(referenceAddExpression);
            if (!trigger) throw bridgeError("UI_NOT_READY", "Flow Components add button is missing.", true);
            await clickAt(trigger);
            for (let ready = 0; ready < 30; ready++) {
              await new Promise((resolve) => setTimeout(resolve, 200));
              if (ready === 2 || ready === 6) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
              picker = await evaluate(pickerProbe);
              if (picker && (picker.rows.length || picker.search)) break;
              if (ready === 4 && !picker) {
                await evaluate(`(() => {
                const buttons=[...document.querySelectorAll('button.add-menu-trigger,button[aria-label="Add ingredients to the prompt box"],button[aria-label="Th\xEAm th\xE0nh ph\u1EA7n v\xE0o \xF4 nh\u1EADp c\xE2u l\u1EC7nh"]')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&!b.disabled});
                if(buttons.length!==1||location.pathname.includes('/edit/'))return false;
                const b=buttons[0];if(b.getAttribute('aria-expanded')!=='true')b.click();return true;
              })()`).catch(() => false);
              }
            }
          }
          if (!picker) throw bridgeError("UI_NOT_READY", "Flow Components picker did not mount.", true);
          const resetPickerSearchAndScroll = async () => {
            await evaluate(`(() => {
            ${resolvePickerRootJs}
            const root=findPickerRoot();
            if(!root)return;
            const inputs=[...root.querySelectorAll(${JSON.stringify(searchSelector)})].filter(x=>x instanceof HTMLInputElement&&visible(x));
            for(const input of inputs){
              if(input.value){
                Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'');
                input.dispatchEvent(new Event('input',{bubbles:true}));
                input.dispatchEvent(new Event('change',{bubbles:true}));
              }
            }
            const scrollers=[...root.querySelectorAll('cdk-virtual-scroll-viewport,.cdk-virtual-scroll-viewport,[class*="scroll"]'),root]
              .filter(el=>el&&el.scrollHeight>el.clientHeight+8);
            for(const scroller of scrollers)scroller.scrollTop=0;
          })()`).catch(() => void 0);
          };
          await resetPickerSearchAndScroll();
          const sanitizeSearchQuery = (rawTitle) => {
            const cleaned = rawTitle.replace(/\s+/g, " ").trim();
            if (!cleaned || /^(?:view details|xem chi tiết|chi tiết|details|info|thông tin)$/i.test(cleaned)) return "";
            return cleaned.slice(0, 48).trim();
          };
          let matched = false, searched = false, clearedAfterSearch = false;
          let staleDetailFps = [];
          for (let attempt = 0; attempt < 48; attempt++) {
            const onProject = await evaluate(`location.pathname.includes('/project/'+${JSON.stringify(expectedProjectId)})&&!location.pathname.includes('/edit/')`);
            if (!onProject) throw bridgeError("PROJECT_MISMATCH", "Project changed during picker selection.", false);
            if (!asbFingerprint(gallery.thumbnail) && attempt > 0 && attempt % 4 === 0) {
              const refreshedTile = await readGalleryTile(mediaId).catch(() => null) ?? await lookupProjectMediaViaRpc(mediaId, true);
              if (refreshedTile?.thumbnail) {
                gallery.thumbnail = refreshedTile.thumbnail;
                recordUnambiguousAsbFp(mediaId, refreshedTile.thumbnail);
              }
              if (!gallery.title && refreshedTile?.title) gallery.title = refreshedTile.title;
            }
            const selection = await evaluate(`((id,fp,projectId)=>{
            if(!location.pathname.includes('/project/'+projectId)||location.pathname.includes('/edit/'))return {state:'missing',search:false};
            ${resolvePickerRootJs}
            const root=findPickerRoot();
            if(!root)return {state:'missing',search:false};
            const search=[...root.querySelectorAll(${JSON.stringify(searchSelector)})].filter(visible).length===1;
            const fingerprint=u=>u?.match(/\\/asb\\/([A-Za-z0-9_-]{20,})(?:[=?&#/]|$)/)?.[1];
            const uuid=u=>(u?.match(/\\/(?:image|media)\\/([0-9a-f-]{36})(?:[/?#]|$)/i)?.[1]||u?.match(/getMediaUrlRedirect\\?name=([0-9a-f-]{36})/i)?.[1])?.toLowerCase();
            const exact=findPickerRows(root).filter(row=>{
              const imgs=[...row.querySelectorAll('img')];
              const idEls=[row,row.closest?.('button'),...row.querySelectorAll('[data-media-id],[data-asset-id],[data-id]'),...imgs].filter(Boolean);
              const ids=idEls.flatMap(e=>['data-media-id','data-asset-id','data-id'].map(k=>e.getAttribute?.(k)?.toLowerCase())).filter(Boolean);
              const bgUrls=[row,...row.querySelectorAll('.asset-thumbnail,[style*="background"]')].map(e=>getComputedStyle(e).backgroundImage||'').filter(v=>v&&v!=='none');
              const urls=[...imgs.flatMap(i=>[i.currentSrc,i.src,i.getAttribute('src'),i.getAttribute('data-src')]),...bgUrls].filter(Boolean);
              return ids.includes(id)||urls.some(u=>uuid(u)===id||(fp&&fingerprint(u)===fp));
            });
            if(exact.length>1)return {state:'ambiguous',search};
            if(exact.length!==1)return {state:'missing',search};
            const row=exact[0],thumb=row.querySelector('.asset-thumbnail,img');
            if(!row.isConnected||!thumb||!visible(thumb))return {state:'missing',search};
            row.scrollIntoView?.({block:'center',inline:'center'});
            const clickTarget=row.closest?.('button')||row;
            const wasActive=Boolean(clickTarget.classList?.contains('asset-item-active')||clickTarget.getAttribute?.('aria-selected')==='true');
            const priorDetailFps=[...root.querySelectorAll('img')]
              .filter(img=>!img.closest('flow-add-menu-asset-item'))
              .flatMap(img=>[img.currentSrc,img.src,img.getAttribute('src')])
              .map(fingerprint)
              .filter(Boolean)
              .filter((v,i,a)=>a.indexOf(v)===i);
            const rowUrls=[...row.querySelectorAll('img')].flatMap(i=>[i.currentSrc,i.src,i.getAttribute('src'),i.getAttribute('data-src')]).filter(Boolean);
            const matchedFp=rowUrls.map(fingerprint).find(Boolean);
            const rect=thumb.getBoundingClientRect();
            const rr=root.getBoundingClientRect();
            if(rect.width>8&&rect.height>8){
              const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
              const inRoot=x>=rr.left+1&&x<=rr.right-1&&y>=rr.top+1&&y<=rr.bottom-1&&x>=2&&y>=2&&x<=window.innerWidth-2&&y<=window.innerHeight-2;
              const hit=inRoot?document.elementFromPoint(x,y):null;
              const hitBtn=hit?.closest?.('button')||null;
              const safeHit=Boolean(hit&&(hit===clickTarget||clickTarget.contains(hit))&&(!hitBtn||hitBtn===clickTarget));
              if(safeHit)return {state:'clickPoint',search,x,y,matchedFp,wasActive,priorDetailFps};
            }
            if(clickTarget!==row){clickTarget.click();return {state:'selected',search,matchedFp,wasActive,priorDetailFps};}
            row.click();return {state:'selected',search};
          })(${JSON.stringify(mediaId.toLowerCase())},${JSON.stringify(asbFingerprint(gallery.thumbnail))},${JSON.stringify(expectedProjectId)})`);
            if (selection.state === "ambiguous") throw bridgeError("MEDIA_FAILED", "Multiple identical assets in Flow picker.", false);
            if (selection.matchedFp) recordUnambiguousAsbFp(mediaId, selection.matchedFp);
            if (selection.state === "clickPoint" && selection.x !== void 0 && selection.y !== void 0) {
              staleDetailFps = selection.wasActive ? [] : selection.priorDetailFps ?? [];
              lastClickMode = `cdp-b${bindAttempt}`;
              await clickAt({ x: selection.x, y: selection.y });
              matched = true;
              break;
            }
            if (selection.state === "selected") {
              staleDetailFps = selection.wasActive ? [] : selection.priorDetailFps ?? [];
              lastClickMode = `dom-b${bindAttempt}`;
              matched = true;
              break;
            }
            picker = await evaluate(pickerProbe);
            const searchQuery = sanitizeSearchQuery(gallery.title);
            if (!searched && attempt >= 3 && picker?.search && searchQuery) {
              searched = await evaluate(`((title)=>{
              ${resolvePickerRootJs}
              const root=findPickerRoot();
              if(!root)return false;
              const inputs=[...root.querySelectorAll(${JSON.stringify(searchSelector)})].filter(x=>x instanceof HTMLInputElement&&visible(x));
              if(inputs.length!==1)return false;
              const input=inputs[0];input.focus();
              Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,title);
              input.dispatchEvent(new Event('input',{bubbles:true}));
              input.dispatchEvent(new Event('change',{bubbles:true}));return true;
            })(${JSON.stringify(searchQuery)})`);
            } else if (searched && !clearedAfterSearch && (picker && picker.rows.length === 0 || attempt >= 10)) {
              clearedAfterSearch = true;
              await resetPickerSearchAndScroll();
            } else if ((!searchQuery || searched) && attempt >= 4 && attempt % 3 === 1) {
              await evaluate(`(() => {
              ${resolvePickerRootJs}
              const root=findPickerRoot();
              if(!root)return;
              const candidates=[...root.querySelectorAll('cdk-virtual-scroll-viewport,.cdk-virtual-scroll-viewport,[class*="scroll"]'),root];
              const scroller=candidates.find(el=>el&&el.scrollHeight>el.clientHeight+8)||candidates[0];
              if(!scroller)return;
              const before=scroller.scrollTop||0;
              const step=Math.max(260,Math.floor((scroller.clientHeight||320)*0.7));
              scroller.scrollTop=before+step;
              if(scroller.scrollTop<=before&&before>0)scroller.scrollTop=0;
            })()`).catch(() => void 0);
            }
            await new Promise((resolve) => setTimeout(resolve, 280));
          }
          if (!matched) throw bridgeError("MEDIA_FAILED", `Exact Reference Media thumbnail missing from picker (id=${mediaId.slice(0, 8)}, hasFp=${asbFingerprint(gallery.thumbnail) ? 1 : 0}, rows=${picker?.rows.length ?? 0}, searched=${searched ? 1 : 0}).`, true);
          const currentFp = asbFingerprint(gallery.thumbnail) ?? verifiedFrameFps(expectedProjectId, mediaId)[0] ?? "";
          const normalizedMediaId = mediaId.toLowerCase();
          const staleArg = JSON.stringify(staleDetailFps);
          const settleTicks = bindAttempt === 0 ? 22 : 28;
          let refreshedRpcForUnverified = false;
          let pendingReclicks = 0;
          let confirmAttempts = 0;
          let lastConfirmSettle = -10;
          let lastReadyFp = "";
          for (let settle = 0; settle < settleTicks; settle += 1) {
            if (settle === 2 || settle === 6 || settle === 12) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
            lastApplied = await readBoundReferenceIds();
            if (JSON.stringify(lastApplied) === expected) {
              directCommit = true;
              break;
            }
            if (lastApplied.includes("__unverified__") && !refreshedRpcForUnverified) {
              refreshedRpcForUnverified = true;
              await lookupProjectMediaViaRpc(mediaId, true);
              lastApplied = await readBoundReferenceIds();
              if (JSON.stringify(lastApplied) === expected) {
                directCommit = true;
                break;
              }
            }
            const onEditNow = await evaluate(`location.pathname.includes('/edit/')`).catch(() => false);
            if (onEditNow) {
              lastConfirmState = "navigated-to-edit";
              break;
            }
            const confirmState = await evaluate(
              `(${FLOW_FRAME_PICKER_CONFIRM_EXACT_SRC})(${JSON.stringify(normalizedMediaId)}, ${JSON.stringify(currentFp)}, ${JSON.stringify(expectedProjectId)}, false, ${staleArg})`
            ).catch(() => ({ state: "closed" }));
            lastConfirmState = confirmState.state;
            if (confirmState.state === "selection-pending") {
              lastReadyFp = "";
              if (pendingReclicks < 2 && (settle === 3 || settle === 8)) {
                pendingReclicks += 1;
                await evaluate(
                  `(${FLOW_FRAME_PICKER_SELECT_EXACT_SRC})(${JSON.stringify(normalizedMediaId)}, ${JSON.stringify(currentFp)}, ${JSON.stringify(expectedProjectId)})`
                ).catch(() => void 0);
                await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
              }
              await new Promise((resolve) => setTimeout(resolve, 200));
              continue;
            }
            if (confirmState.state === "ready" && confirmAttempts < 3 && settle - lastConfirmSettle >= 3) {
              const reportedFp = typeof confirmState.detailFp === "string" ? confirmState.detailFp : "";
              const freshFp = reportedFp && reportedFp !== currentFp ? reportedFp : "";
              if (freshFp) {
                if (freshFp !== lastReadyFp) {
                  lastReadyFp = freshFp;
                  await new Promise((resolve) => setTimeout(resolve, 200));
                  continue;
                }
                recordUnambiguousAsbFp(mediaId, freshFp);
              } else if (reportedFp) {
                recordUnambiguousAsbFp(mediaId, reportedFp);
              }
              confirmAttempts += 1;
              lastConfirmSettle = settle;
              confirmClicked = true;
              if (confirmAttempts === 2 && confirmState.x !== void 0 && confirmState.y !== void 0) {
                await clickAt({ x: confirmState.x, y: confirmState.y }).catch(() => void 0);
              } else {
                await evaluate(
                  `(${FLOW_FRAME_PICKER_CONFIRM_EXACT_SRC})(${JSON.stringify(normalizedMediaId)}, ${JSON.stringify(currentFp)}, ${JSON.stringify(expectedProjectId)}, true, ${staleArg})`
                ).catch(() => void 0);
              }
              if (confirmAttempts >= 2) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
              await new Promise((resolve) => setTimeout(resolve, 250));
              continue;
            }
            if (confirmState.state === "closed" && confirmClicked) break;
            await new Promise((resolve) => setTimeout(resolve, 200));
          }
          if (confirmClicked && !directCommit) {
            let postConfirmOk = false;
            for (let waitChip = 0; waitChip < 15; waitChip += 1) {
              if (waitChip === 2 || waitChip === 7) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
              lastApplied = await readBoundReferenceIds();
              if (JSON.stringify(lastApplied) === expected) {
                postConfirmOk = true;
                directCommit = true;
                break;
              }
              await new Promise((resolve) => setTimeout(resolve, 200));
            }
            if (!postConfirmOk && bindAttempt === 0) {
              confirmClicked = false;
            }
          }
        }
        if (!directCommit && !confirmClicked) {
          const pickerStillOpen = Boolean(await evaluate(pickerProbe).catch(() => null));
          const appliedTag = lastApplied.map((x) => x.startsWith("__") ? x : x.slice(0, 8)).join(",");
          throw bridgeError(
            "UI_NOT_READY",
            `Flow Add to prompt unavailable and no exact media chip was committed (ref=${index + 1}/${mediaIds.length}, applied=[${appliedTag}], pickerOpen=${pickerStillOpen ? 1 : 0}, click=${lastClickMode}, confirm=${lastConfirmState}).`,
            true
          );
        }
        let confirmed = directCommit;
        for (let attempt = 0; attempt < 30 && !confirmed; attempt += 1) {
          if (attempt === 2 || attempt === 8) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
          lastApplied = await readBoundReferenceIds();
          if (JSON.stringify(lastApplied) === expected) {
            confirmed = true;
            break;
          }
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
        if (!confirmed) {
          const onEdit = await evaluate(`location.pathname.includes('/edit/')`).catch(() => false);
          const appliedTag = lastApplied.map((x) => x.startsWith("__") ? x : x.slice(0, 8)).join(",");
          const expectedTag = mediaIds.slice(0, index + 1).map((x) => x.slice(0, 8)).join(",");
          throw bridgeError(
            "MEDIA_FAILED",
            `Flow did not commit the exact media ID in its reference chip (ref=${index + 1}/${mediaIds.length}, applied=[${appliedTag}], expected=[${expectedTag}], onEdit=${onEdit ? 1 : 0}, confirm=${lastConfirmState}).`,
            true
          );
        }
      }
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const overlays = await evaluate(`[...document.querySelectorAll('.cdk-overlay-pane, .mobile-overlay[aria-label="Add assets to the project"]')].filter((pane) => {
        const rect = pane.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      }).length`).catch(() => 0);
        if (!overlays) break;
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
          type: "keyDown",
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27
        }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27
        }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 180));
      }
      const applied = await readBoundReferenceIds();
      if (JSON.stringify(applied) !== JSON.stringify(mediaIds)) {
        throw bridgeError(
          "MEDIA_FAILED",
          `Flow Reference Media order mismatch (requested ${mediaIds.join(", ")}, applied ${applied.join(", ")}).`,
          true
        );
      }
      return { ok: true, mediaIds: applied };
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function bindRealtimeMode(tab, mode) {
    const requested = mode === "IMAGE" || mode === "VIDEO" ? mode : null;
    if (tab.id === void 0 || !requested) {
      throw bridgeError("INVALID_VALUE", "Mode must be IMAGE or VIDEO.", false);
    }
    await ensureDesktopViewport(tab);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (response.exceptionDetails) {
        throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow DOM evaluation failed.", true);
      }
      return response.result?.value;
    };
    const clickAt = (x, y) => cdpClickAt(target, x, y, randomClickHoldMs());
    const readChip = () => evaluate(`(() => {
    const button = [...document.querySelectorAll('button.settings-trigger-button')].find((b) => {
      const r = b.getBoundingClientRect();
      return r.width > 8 && r.height > 8;
    });
    return button ? (button.innerText || '').replace(/\\s+/g, ' ').trim() : '';
  })()`);
    const ensureClassicComposerExposed = async () => {
      if (await readChip()) return;
      await evaluate(`(() => {
      const backBtn = document.querySelector('flow-agent-panel button[aria-label="Quay l\u1EA1i"], flow-agent-panel button[aria-label="Back"]');
      if (backBtn && backBtn.getBoundingClientRect().width > 0) backBtn.click();
      const closeBtn = [...document.querySelectorAll('flow-agent-panel button')].find((b) =>
        /right_panel_close/i.test(b.innerText || '') || /^(\u0111\xF3ng|close)$/i.test((b.getAttribute('aria-label') || '').trim()),
      );
      if (closeBtn && closeBtn.getBoundingClientRect().width > 0) closeBtn.click();
      const agentSwitch = [...document.querySelectorAll('button.switch, button[aria-label*="T\xE1c nh\xE2n"], button[aria-label*="Flow Agent" i]')].find((b) =>
        (b.classList.contains('checked') || b.getAttribute('aria-checked') === 'true') && b.getBoundingClientRect().width > 0,
      );
      if (agentSwitch) agentSwitch.click();
    })()`).catch(() => void 0);
      await new Promise((resolve) => setTimeout(resolve, 450));
    };
    const closeOverlays = async () => {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const count = await evaluate(`document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"]').length`).catch(() => 0);
        if (!count) return;
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
          type: "keyDown",
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27
        }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27
        }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 140));
      }
    };
    const modeMatches = (chip) => canSubmitGenerateWithComposerMode({
      kind: requested === "VIDEO" ? "t2v" : "t2i",
      liveChipText: chip
    });
    if (!isFlowDebuggerSessionOwned(tab.id) && typeof chrome !== "undefined" && chrome.scripting?.executeScript) {
      const quickChip = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const button = [...document.querySelectorAll("button.settings-trigger-button")].find((b) => {
            const r = b.getBoundingClientRect();
            return r.width > 8 && r.height > 8;
          });
          return button ? (button.innerText || "").replace(/\s+/g, " ").trim() : "";
        }
      }).then((res) => String(res?.[0]?.result ?? "")).catch(() => "");
      if (quickChip && modeMatches(quickChip)) {
        return { ok: true, value: requested };
      }
    }
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to switch mode: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (!reused && tab.id !== void 0) await dismissFlowOnboardingPopup(tab.id);
      await closeOverlays();
      await ensureClassicComposerExposed();
      let chip = await readChip();
      if (modeMatches(chip)) return { ok: true, value: requested };
      clearModelProof();
      for (let attempt = 0; attempt < 3; attempt += 1) {
        await ensureClassicComposerExposed();
        const trigger = await evaluate(`(() => {
        const button = [...document.querySelectorAll('button.settings-trigger-button')].find((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 8 && r.height > 8;
        });
        if (!button) return { ok: false };
        button.scrollIntoView({ block: 'center', inline: 'center' });
        const r = button.getBoundingClientRect();
        return r.width > 8 && r.height > 8
          ? { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 }
          : { ok: false };
      })()`);
        if (!trigger.ok || trigger.x === void 0 || trigger.y === void 0) {
          await new Promise((resolve) => setTimeout(resolve, 250));
          continue;
        }
        await clickAt(trigger.x, trigger.y);
        await new Promise((resolve) => setTimeout(resolve, 350));
        const targetMode = await evaluate(`(() => {
        const group = document.querySelector('flow-toggles[aria-label="Mode"], flow-toggles[aria-label="Ch\u1EBF \u0111\u1ED9"]')
          || [...document.querySelectorAll('flow-toggles')].find((g) =>
            [...g.querySelectorAll('button[role="radio"]')].some((c) => /^(video|image|h\xECnh \u1EA3nh)$/i.test((c.querySelector('.toggle-text')?.textContent || '').trim())),
          );
        const controls = group ? [...group.querySelectorAll('button[role="radio"]')] : [];
        const label = (control) => (control.querySelector('.toggle-text')?.textContent || '').trim().toLowerCase();
        const wanted = controls.find((control) => label(control) === (${requested === "VIDEO"} ? 'video' : 'image') ||
          label(control) === (${requested === "VIDEO"} ? 'video' : 'h\xECnh \u1EA3nh'));
        if (!wanted) return { ok: false, options: controls.map(label) };
        wanted.scrollIntoView({ block: 'center', inline: 'center' });
        const r = wanted.getBoundingClientRect();
        return r.width > 8 && r.height > 8
          ? { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 }
          : { ok: false };
      })()`);
        if (!targetMode.ok || targetMode.x === void 0 || targetMode.y === void 0) {
          await closeOverlays();
          await new Promise((resolve) => setTimeout(resolve, 250));
          continue;
        }
        await clickAt(targetMode.x, targetMode.y);
        for (let verify = 0; verify < 12; verify += 1) {
          const checked = await evaluate(`(() => {
          const group = document.querySelector('flow-toggles[aria-label="Mode"], flow-toggles[aria-label="Ch\u1EBF \u0111\u1ED9"]')
            || [...document.querySelectorAll('flow-toggles')].find((g) =>
              [...g.querySelectorAll('button[role="radio"]')].some((c) => /^(video|image|h\xECnh \u1EA3nh)$/i.test((c.querySelector('.toggle-text')?.textContent || '').trim())),
            );
          const selected = group?.querySelector('button[role="radio"][aria-checked="true"] .toggle-text');
          const value = (selected?.textContent || '').trim().toLowerCase();
          return value === (${requested === "VIDEO"} ? 'video' : 'image') ||
            value === (${requested === "VIDEO"} ? 'video' : 'h\xECnh \u1EA3nh');
        })()`).catch(() => false);
          chip = await readChip();
          if (checked && modeMatches(chip)) break;
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
        await closeOverlays();
        let stableReads = 0;
        for (let tick = 0; tick < 6; tick += 1) {
          chip = await readChip();
          stableReads = modeMatches(chip) ? stableReads + 1 : 0;
          if (stableReads >= 2) return { ok: true, value: requested };
          await new Promise((resolve) => setTimeout(resolve, 220));
        }
      }
      let finalStableReads = 0;
      for (let tick = 0; tick < 4; tick += 1) {
        chip = await readChip();
        finalStableReads = modeMatches(chip) ? finalStableReads + 1 : 0;
        if (finalStableReads >= 2) return { ok: true, value: requested };
        if (tick < 3) await new Promise((resolve) => setTimeout(resolve, 180));
      }
      throw bridgeError(
        "UI_NOT_READY",
        `Flow composer did not commit ${requested} mode (chip: ${chip || "none"}).`,
        true
      );
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function bindRealtimeDuration(tab, value) {
    const requested = Number(value);
    if (tab.id === void 0 || !Number.isFinite(requested) || requested <= 0) {
      throw bridgeError("INVALID_VALUE", "Duration must be a positive number of seconds.", false);
    }
    await ensureDesktopViewport(tab);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (response.exceptionDetails) {
        throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow DOM evaluation failed.", true);
      }
      return response.result?.value;
    };
    const clickAt = (x, y) => cdpClickAt(target, x, y, randomClickHoldMs());
    const closeOverlays = async () => {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const count = await evaluate(`document.querySelectorAll('.cdk-overlay-pane').length`).catch(() => 0);
        if (!count) return;
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
          type: "keyDown",
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27
        }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27
        }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 140));
      }
    };
    const readDuration = () => evaluate(`(() => {
    const button = document.querySelector('button.settings-trigger-button');
    const text = (button?.innerText || '').replace(/\\s+/g, ' ').trim().toLowerCase();
    const match = text.match(/(?:^|\\s|\xB7)(\\d+)\\s*(?:s|sec|seconds?|gi\xE2y|giay)(?:\\s|$|\xB7)/i);
    return match ? Number(match[1]) : null;
  })()`);
    if (!isFlowDebuggerSessionOwned(tab.id) && typeof chrome !== "undefined" && chrome.scripting?.executeScript) {
      const quickDuration = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const button = document.querySelector("button.settings-trigger-button");
          const text = (button?.innerText || "").replace(/\s+/g, " ").trim().toLowerCase();
          const match = text.match(/(?:^|\s|·)(\d+)\s*(?:s|sec|seconds?|giây|giay)(?:\s|$|·)/i);
          return match ? Number(match[1]) : null;
        }
      }).then((res) => typeof res?.[0]?.result === "number" ? res[0].result : null).catch(() => null);
      if (quickDuration === requested) return { ok: true, value: requested };
    }
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to set duration: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (!reused && tab.id !== void 0) await dismissFlowOnboardingPopup(tab.id);
      await closeOverlays();
      if (await readDuration() === requested) return { ok: true, value: requested };
      let lastAvailable = [];
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const trigger = await evaluate(`(() => {
        const button = document.querySelector('button.settings-trigger-button');
        if (!button) return { ok: false };
        button.scrollIntoView({ block: 'center', inline: 'center' });
        const r = button.getBoundingClientRect();
        return r.width > 8 && r.height > 8
          ? { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 }
          : { ok: false };
      })()`);
        if (!trigger.ok || trigger.x === void 0 || trigger.y === void 0) {
          await new Promise((resolve) => setTimeout(resolve, 220));
          continue;
        }
        await clickAt(trigger.x, trigger.y);
        await new Promise((resolve) => setTimeout(resolve, 350));
        const sliderApplied = await evaluate(`(() => {
        const panes = [...document.querySelectorAll('.cdk-overlay-pane')].filter((pane) => {
          const r = pane.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });
        const pane = panes.find((p) => p.querySelector('mat-slider input[type="range"], input[type="range"]'));
        const inp = pane?.querySelector('mat-slider input[type="range"], input[type="range"]');
        if (!pane || !inp) return { handled: false };
        const text = (pane.innerText || '').replace(/\\s+/g, ' ');
        const secMatch = text.match(/(?:\u0110\u1ED9 d\xE0i|Duration|Length)\\s*(\\d+)\\s*(?:s|sec|seconds?|gi\xE2y|giay)/i);
        const currentSec = secMatch ? Number(secMatch[1]) : NaN;
        const min = Number(inp.min || 0);
        const max = Number(inp.max || 0);
        const currentVal = Number(inp.value);
        if (!Number.isFinite(currentSec) || !Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(currentVal)) {
          return { handled: false };
        }
        const minSec = currentSec - (currentVal - min);
        const maxSec = currentSec + (max - currentVal);
        const targetVal = currentVal + (${requested} - currentSec);
        if (targetVal < min || targetVal > max) {
          return { handled: true, outOfRange: true, minSec, maxSec };
        }
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        if (setter) setter.call(inp, String(targetVal));
        else inp.value = String(targetVal);
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        return { handled: true, minSec, maxSec };
      })()`);
        if (sliderApplied.handled) {
          if (sliderApplied.outOfRange) {
            await closeOverlays();
            throw bridgeError(
              "INVALID_VALUE",
              `Flow duration slider supports ${sliderApplied.minSec ?? "?"}s\u2013${sliderApplied.maxSec ?? "?"}s, cannot set ${requested}s.`,
              false
            );
          }
          await new Promise((resolve) => setTimeout(resolve, 400));
          await closeOverlays();
          let stableReads2 = 0;
          for (let tick = 0; tick < 6; tick += 1) {
            const applied2 = await readDuration();
            stableReads2 = applied2 === requested ? stableReads2 + 1 : 0;
            if (stableReads2 >= 2) return { ok: true, value: requested };
            await new Promise((resolve) => setTimeout(resolve, 180));
          }
          continue;
        }
        const targetDuration = await evaluate(`(() => {
        const parse = (value) => {
          const text = (value || '').replace(/\\s+/g, ' ').trim().toLowerCase();
          const match = text.match(/^(\\d+)\\s*(?:s|sec|seconds?|gi\xE2y|giay)$/i);
          return match ? Number(match[1]) : null;
        };
        const panes = [...document.querySelectorAll('.cdk-overlay-pane')].filter((pane) => {
          const r = pane.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });
        const controls = panes.flatMap((pane) => [...pane.querySelectorAll('button[role="radio"], .mat-button-toggle-button, button')]);
        const durationControls = controls.map((control) => ({ control, seconds: parse(control.innerText || control.textContent || '') }))
          .filter((entry) => entry.seconds !== null);
        const available = [...new Set(durationControls.map((entry) => entry.seconds))];
        const wanted = durationControls.find((entry) => entry.seconds === ${requested});
        if (!wanted) return { ok: false, hasPane: panes.length > 0, available };
        const r = wanted.control.getBoundingClientRect();
        return r.width > 8 && r.height > 8
          ? { ok: true, hasPane: true, x: r.left + r.width / 2, y: r.top + r.height / 2, available }
          : { ok: false, hasPane: panes.length > 0, available };
      })()`);
        lastAvailable = targetDuration.available || [];
        if (!targetDuration.ok || targetDuration.x === void 0 || targetDuration.y === void 0) {
          await closeOverlays();
          if (lastAvailable.length > 0 && !lastAvailable.includes(requested)) {
            throw bridgeError("INVALID_VALUE", `Flow does not expose ${requested}s for the selected model/mode.`, false);
          }
          if (targetDuration.hasPane && lastAvailable.length === 0) {
            throw bridgeError("NO_UI_COUNTERPART", "Flow duration control is not available for the selected model/mode.", false);
          }
          await new Promise((resolve) => setTimeout(resolve, 220));
          continue;
        }
        await clickAt(targetDuration.x, targetDuration.y);
        await new Promise((resolve) => setTimeout(resolve, 450));
        await closeOverlays();
        let stableReads = 0;
        for (let tick = 0; tick < 6; tick += 1) {
          const applied2 = await readDuration();
          stableReads = applied2 === requested ? stableReads + 1 : 0;
          if (stableReads >= 2) return { ok: true, value: requested };
          await new Promise((resolve) => setTimeout(resolve, 180));
        }
      }
      const applied = await readDuration();
      throw bridgeError("UI_NOT_READY", `Flow duration did not commit ${requested}s (read back ${applied ?? "none"}).`, true);
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function bindRealtimeAspectRatio(tab, value) {
    const requested = String(value ?? "").replace(/\s+/g, " ").trim();
    if (tab.id === void 0 || !/^\d{1,2}:\d{1,2}$/.test(requested)) {
      throw bridgeError("INVALID_VALUE", "Aspect ratio must use NN:NN format.", false);
    }
    await ensureDesktopViewport(tab);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true
      });
      if (response.exceptionDetails) {
        throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow aspectRatio read failed.", true);
      }
      return response.result?.value;
    };
    const clickAt = (x, y) => cdpClickAt(target, x, y, randomClickHoldMs());
    const closeOverlays = async () => {
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const count = await evaluate(
          `[...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"]')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; }).length`
        ).catch(() => 0);
        if (!count) break;
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
    };
    const readChipRatio = () => evaluate(`(() => {
    const allBtns = [...document.querySelectorAll('button.settings-trigger-button')];
    const button = allBtns.find((b) => { const r = b.getBoundingClientRect(); return r.width > 8 && r.height > 8; }) || allBtns[0];
    if (!button) return null;
    const icon = [...button.querySelectorAll('i.google-symbols, .google-symbols, mat-icon')]
      .map((el) => (el.textContent || '').trim().toLowerCase())
      .find((t) => /^crop_(?:\\d+_\\d+|square|landscape|portrait|free)$/.test(t));
    if (icon === 'crop_16_9') return '16:9';
    if (icon === 'crop_9_16') return '9:16';
    if (icon === 'crop_square') return '1:1';
    if (icon && /^crop_\\d+_\\d+$/.test(icon)) return icon.replace(/^crop_/, '').replace('_', ':');
    const text = (button.innerText || '').replace(/\\s+/g, ' ').trim();
    const match = text.match(/\\b(\\d{1,2}:\\d{1,2})\\b/);
    return match ? match[1] : null;
  })()`);
    const readNestedTriggerRatio = () => evaluate(`(() => {
    const norm = (s) => (s || '').normalize('NFC').replace(/\\s+/g, ' ').trim();
    const isRatioTrigger = (el) => {
      const popup = el.getAttribute('aria-haspopup');
      if (!popup || popup === 'false') return false;
      const aria = norm(el.getAttribute('aria-label'));
      const title = norm(el.getAttribute('title'));
      const text = norm(el.innerText || el.textContent);
      if (/t[\u1EF7\u1EC9]\\s*l\u1EC7(?:\\s*khung\\s*h\xECnh)?|aspect\\s*ratio/i.test(aria + ' ' + title)) return true;
      if (/banana|veo|omni|imagen|m\xF4 h\xECnh|model/i.test(aria + ' ' + text)) return false;
      const hasCropIcon = [...el.querySelectorAll('i.google-symbols, .google-symbols, mat-icon')]
        .some((i) => /^crop_/.test(norm(i.textContent).toLowerCase()));
      return hasCropIcon || /(?:^|[^\\d])(\\d{1,2}:\\d{1,2})(?!\\d)/.test(text);
    };
    const triggers = [...document.querySelectorAll('.cdk-overlay-pane [aria-haspopup], [role="menu"][data-state="open"] [aria-haspopup]')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 8 && r.height > 8 && isRatioTrigger(el);
      });
    for (const el of triggers) {
      const aria = norm(el.getAttribute('aria-label')).match(/(?:^|[^\\d])(\\d{1,2}:\\d{1,2})(?!\\d)/)?.[1];
      if (aria) return aria;
      const txt = norm(el.innerText || el.textContent).match(/(?:^|[^\\d])(\\d{1,2}:\\d{1,2})(?!\\d)/)?.[1];
      if (txt) return txt;
    }
    return null;
  })()`).catch(() => null);
    let lastStage = "init";
    let lastChip = null;
    let lastTrigger = null;
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to set aspectRatio: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (!reused && tab.id !== void 0) await dismissFlowOnboardingPopup(tab.id);
      await closeOverlays();
      lastChip = await readChipRatio();
      if (lastChip === requested) return { ok: true, value: requested };
      for (let attempt = 0; attempt < 3; attempt += 1) {
        let trigger = { ok: false };
        for (let waitBtn = 0; waitBtn < 10; waitBtn += 1) {
          trigger = await evaluate(`(() => {
          const allBtns = [...document.querySelectorAll('button.settings-trigger-button')];
          const button = allBtns.find((b) => { const br = b.getBoundingClientRect(); return br.width > 8 && br.height > 8; }) || allBtns[0];
          if (!button) return { ok: false };
          button.scrollIntoView({ block: 'center', inline: 'center' });
          const r = button.getBoundingClientRect();
          return r.width > 8 && r.height > 8 ? { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 } : { ok: false };
        })()`);
          if (trigger.ok && trigger.x !== void 0 && trigger.y !== void 0) break;
          await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
        if (!trigger.ok || trigger.x === void 0 || trigger.y === void 0) {
          lastStage = "settings-trigger-missing";
          await new Promise((resolve) => setTimeout(resolve, 220));
          continue;
        }
        await clickAt(trigger.x, trigger.y);
        let inspect = { kind: "missing" };
        for (let waitMenu = 0; waitMenu < 8; waitMenu += 1) {
          await new Promise((resolve) => setTimeout(resolve, waitMenu === 0 ? 280 : 160));
          if (waitMenu === 2) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
          inspect = await evaluate(`((req) => {
          const norm = (s) => (s || '').normalize('NFC').replace(/\\s+/g, ' ').trim();
          const panes = [...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"]')].filter((p) => {
            if (String(p.className || '').includes('exit-animation')) return false;
            const r = p.getBoundingClientRect();
            return r.width > 8 && r.height > 8;
          });
          const menu = panes.find((p) => /video|h\xECnh \u1EA3nh|image|nano banana|omni|veo|t\u1EF7 l\u1EC7|aspect|ngang|d\u1ECDc|landscape|portrait/i.test(norm(p.innerText)));
          if (!menu) return { kind: 'missing' };

          const nested = [...menu.querySelectorAll('[aria-haspopup]')].find((el) => {
            const popup = el.getAttribute('aria-haspopup');
            if (!popup || popup === 'false') return false;
            const aria = norm(el.getAttribute('aria-label'));
            const title = norm(el.getAttribute('title'));
            const text = norm(el.innerText || el.textContent);
            if (/t[\u1EF7\u1EC9]\\s*l\u1EC7(?:\\s*khung\\s*h\xECnh)?|aspect\\s*ratio/i.test(aria + ' ' + title)) return true;
            if (/banana|veo|omni|imagen|m\xF4 h\xECnh|model/i.test(aria + ' ' + text)) return false;
            const hasCropIcon = [...el.querySelectorAll('i.google-symbols, .google-symbols, mat-icon')]
              .some((i) => /^crop_/.test(norm(i.textContent).toLowerCase()));
            return hasCropIcon || /(?:^|[^\\d])(\\d{1,2}:\\d{1,2})(?!\\d)/.test(text);
          });
          if (nested) {
            const ariaRatio = norm(nested.getAttribute('aria-label')).match(/(?:^|[^\\d])(\\d{1,2}:\\d{1,2})(?!\\d)/)?.[1];
            const textRatio = norm(nested.innerText || nested.textContent).match(/(?:^|[^\\d])(\\d{1,2}:\\d{1,2})(?!\\d)/)?.[1];
            const current = ariaRatio || textRatio || null;
            if (current === req) return { kind: 'already', current };
            nested.scrollIntoView({ block: 'center', inline: 'center' });
            const r = nested.getBoundingClientRect();
            return r.width > 8 && r.height > 8 ? { kind: 'nested', x: r.left + r.width / 2, y: r.top + r.height / 2, current } : { kind: 'missing', current };
          }

          const isChecked = (el) => {
            const cls = String(el.className || '').toLowerCase();
            return el.getAttribute('aria-checked') === 'true'
              || el.getAttribute('aria-pressed') === 'true'
              || cls.includes('mat-button-toggle-checked')
              || cls.includes('selected')
              || cls.includes('active')
              || Boolean(el.closest('.mat-button-toggle-checked'));
          };
          const btns = [...menu.querySelectorAll('button.mat-button-toggle-button, [role="radio"], button')].filter((b) => {
            const popup = b.getAttribute('aria-haspopup');
            return (!popup || popup === 'false') && b.getBoundingClientRect().width > 8 && b.getBoundingClientRect().height > 8;
          });
          const ratioOfBtn = (b) => {
            const icon = [...b.querySelectorAll('i.google-symbols, .google-symbols, mat-icon')]
              .map((i) => norm(i.textContent).toLowerCase())
              .find((t) => /^crop_/.test(t));
            if (icon === 'crop_16_9' || icon === 'crop_landscape') return '16:9';
            if (icon === 'crop_9_16' || icon === 'crop_portrait') return '9:16';
            if (icon === 'crop_square') return '1:1';
            if (icon && /^crop_\\d+_\\d+$/.test(icon)) return icon.replace(/^crop_/, '').replace('_', ':');
            const txt = norm(b.innerText).toLowerCase();
            const m = txt.match(/\\b(\\d{1,2}:\\d{1,2})\\b/);
            if (m) return m[1];
            if (/\\b(?:ngang|landscape)\\b/.test(txt)) return '16:9';
            if (/\\b(?:d\u1ECDc|doc|portrait)\\b/.test(txt)) return '9:16';
            return null;
          };
          const ratioBtns = btns.map((b) => ({ b, ratio: ratioOfBtn(b) })).filter((entry) => Boolean(entry.ratio));
          if (!ratioBtns.length) return { kind: 'no_counterpart' };
          const match = ratioBtns.find((entry) => entry.ratio === req);
          if (!match) return { kind: 'missing' };
          if (isChecked(match.b)) return { kind: 'already', current: match.ratio };
          match.b.scrollIntoView({ block: 'center', inline: 'center' });
          const r = match.b.getBoundingClientRect();
          return { kind: 'legacy', x: r.left + r.width / 2, y: r.top + r.height / 2 };
        })(${JSON.stringify(requested)})`);
          if (inspect.kind !== "missing") break;
        }
        lastStage = `inspect:${inspect.kind}`;
        if (inspect.current) lastTrigger = inspect.current;
        if (inspect.kind === "already") {
          await closeOverlays();
          return { ok: true, value: requested };
        }
        if (inspect.kind === "no_counterpart") {
          await closeOverlays();
          throw bridgeError("NO_UI_COUNTERPART", `Flow aspectRatio control "${requested}" not found.`, false);
        }
        if (inspect.kind === "missing" || inspect.x === void 0 || inspect.y === void 0) {
          await closeOverlays();
          await new Promise((resolve) => setTimeout(resolve, 220));
          continue;
        }
        if (inspect.kind === "nested") {
          await clickAt(inspect.x, inspect.y);
          let itemPos = { ok: false };
          for (let wait = 0; wait < 14; wait += 1) {
            await new Promise((resolve) => setTimeout(resolve, 120));
            if (wait === 2 || wait === 6) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
            itemPos = await evaluate(`((req) => {
            const norm = (s) => (s || '').normalize('NFC').replace(/\\s+/g, ' ').trim();
            const valOf = (it) => {
              const label = it.querySelector('.label');
              const t = norm(label?.textContent || it.innerText || it.textContent);
              const ratioMatch = t.match(/(?:^|[^\\d])(\\d{1,2}:\\d{1,2})(?!\\d)/);
              if (ratioMatch) return ratioMatch[1];
              const icon = [...it.querySelectorAll('i.google-symbols, .google-symbols, mat-icon')]
                .map((i) => norm(i.textContent).toLowerCase())
                .find((c) => /^crop_/.test(c));
              if (icon === 'crop_16_9') return '16:9';
              if (icon === 'crop_9_16') return '9:16';
              if (icon === 'crop_square') return '1:1';
              if (icon && /^crop_\\d+_\\d+$/.test(icon)) return icon.replace(/^crop_/, '').replace('_', ':');
              return null;
            };
            const panels = [...document.querySelectorAll('.aspect-ratio-menu-panel, [role="menu"]')]
              .filter((p) => !String(p.className || '').includes('exit-animation') && p.getBoundingClientRect().width > 8);
            let activePanel = null;
            let items = [];
            for (const p of panels.reverse()) {
              const candidates = [...p.querySelectorAll('[role="menuitemradio"], [role="menuitem"], [role="option"]')]
                .filter((it) => Boolean(valOf(it)));
              if (candidates.length > 0) {
                activePanel = p;
                items = candidates;
                break;
              }
            }
            if (!items.length || !activePanel) return { ok: false };
            const found = items.find((it) => valOf(it) === req);
            if (!found) return { ok: false, notFound: true };
            // 9:16 is the 10th of 14 items in .aspect-ratio-menu-panel; scroll it into
            // the visible menu container before measuring coordinates for CDP click.
            found.scrollIntoView({ block: 'center', inline: 'center' });
            const r = found.getBoundingClientRect();
            const pr = activePanel.getBoundingClientRect();
            if (r.width <= 8 || r.height <= 8) return { ok: false };
            const x = Math.round(r.left + r.width / 2);
            const y = Math.round(r.top + r.height / 2);
            const inViewport = x >= 2 && y >= 2 && x <= window.innerWidth - 2 && y <= window.innerHeight - 2;
            const inPanel = y >= pr.top + 1 && y <= pr.bottom - 1 && x >= pr.left + 1 && x <= pr.right - 1;
            const hit = inViewport ? document.elementFromPoint(x, y) : null;
            const hitOk = Boolean(inViewport && inPanel && hit && (hit === found || found.contains(hit)));
            return { ok: true, hitOk, x, y };
          })(${JSON.stringify(requested)})`);
            if (itemPos.ok || itemPos.notFound) break;
            if (wait === 5 && !itemPos.ok) {
              await evaluate(`(() => {
              const norm = (s) => (s || '').normalize('NFC').replace(/\\s+/g, ' ').trim();
              const trigger = [...document.querySelectorAll('.cdk-overlay-pane [aria-haspopup]')].find((el) => {
                const popup = el.getAttribute('aria-haspopup');
                if (!popup || popup === 'false') return false;
                return /t[\u1EF7\u1EC9]\\s*l\u1EC7(?:\\s*khung\\s*h\xECnh)?|aspect\\s*ratio/i.test(norm(el.getAttribute('aria-label')) + ' ' + norm(el.getAttribute('title')));
              });
              if (trigger && trigger.getAttribute('aria-expanded') !== 'true') trigger.click();
            })()`).catch(() => void 0);
            }
          }
          if (itemPos.notFound) {
            await closeOverlays();
            throw bridgeError("INVALID_VALUE", `Flow aspectRatio control "${requested}" not found.`, false);
          }
          if (!itemPos.ok || itemPos.x === void 0 || itemPos.y === void 0) {
            lastStage = "nested-submenu-missing";
            await closeOverlays();
            continue;
          }
          if (itemPos.hitOk) {
            lastStage = "nested-cdp-click";
            await clickAt(itemPos.x, itemPos.y);
          } else {
            lastStage = "nested-dom-click";
            await evaluate(`((req) => {
            const norm = (s) => (s || '').normalize('NFC').replace(/\\s+/g, ' ').trim();
            const valOf = (it) => {
              const label = it.querySelector('.label');
              const t = norm(label?.textContent || it.innerText || it.textContent);
              return t.match(/(?:^|[^\\d])(\\d{1,2}:\\d{1,2})(?!\\d)/)?.[1] ?? null;
            };
            const panels = [...document.querySelectorAll('.aspect-ratio-menu-panel, [role="menu"]')]
              .filter((p) => !String(p.className || '').includes('exit-animation') && p.getBoundingClientRect().width > 8);
            for (const p of panels.reverse()) {
              const found = [...p.querySelectorAll('[role="menuitemradio"], [role="menuitem"], [role="option"]')].find((it) => valOf(it) === req);
              if (found) {
                found.scrollIntoView({ block: 'center', inline: 'center' });
                found.click();
                return true;
              }
            }
            return false;
          })(${JSON.stringify(requested)})`).catch(() => false);
          }
          let committed = false;
          for (let tick = 0; tick < 8; tick += 1) {
            await new Promise((resolve) => setTimeout(resolve, 160));
            if (tick === 2) await pumpHiddenVirtualScrollFrame(target).catch(() => void 0);
            const fromTrigger = await readNestedTriggerRatio();
            const fromChip = await readChipRatio();
            if (fromTrigger) lastTrigger = fromTrigger;
            if (fromChip) lastChip = fromChip;
            const triggerConflicts = Boolean(fromTrigger && fromTrigger !== requested);
            const chipConflicts = Boolean(fromChip && fromChip !== requested);
            if (!triggerConflicts && !chipConflicts && (fromTrigger === requested || fromChip === requested)) {
              committed = true;
              break;
            }
          }
          await closeOverlays();
          if (committed) return { ok: true, value: requested };
          for (let tick = 0; tick < 4; tick += 1) {
            lastChip = await readChipRatio();
            if (lastChip === requested) return { ok: true, value: requested };
            await new Promise((resolve) => setTimeout(resolve, 180));
          }
          continue;
        }
        lastStage = "legacy-cdp-click";
        await clickAt(inspect.x, inspect.y);
        await new Promise((resolve) => setTimeout(resolve, 300));
        await closeOverlays();
        for (let tick = 0; tick < 5; tick += 1) {
          lastChip = await readChipRatio();
          if (lastChip === requested) return { ok: true, value: requested };
          await new Promise((resolve) => setTimeout(resolve, 180));
        }
      }
      throw bridgeError(
        "UI_NOT_READY",
        `Flow aspectRatio did not commit ${requested} (stage=${lastStage}, chip=${lastChip ?? "none"}, trigger=${lastTrigger ?? "none"}).`,
        true
      );
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function bindRealtimeBatch(tab, value) {
    const requested = String(value ?? "").replace(/^x/i, "").trim();
    if (tab.id === void 0 || !/^[1-4]$/.test(requested)) {
      throw bridgeError("INVALID_VALUE", "Batch must be 1, 2, 3, or 4.", false);
    }
    await ensureDesktopViewport(tab);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true
      });
      if (response.exceptionDetails) {
        throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow batch read failed.", true);
      }
      return response.result?.value;
    };
    const clickAt = (x, y) => cdpClickAt(target, x, y, randomClickHoldMs());
    const closeOverlays = async () => {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const count = await evaluate(`document.querySelectorAll('.cdk-overlay-pane').length`).catch(() => 0);
        if (!count) break;
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 140));
      }
    };
    const readChipBatch = () => evaluate(`(() => {
    const button = document.querySelector('button.settings-trigger-button');
    const text = (button?.innerText || '').replace(/\\s+/g, ' ').trim();
    return text.match(/x([1-4])/i)?.[1] ?? null;
  })()`);
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to set batch: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (!reused && tab.id !== void 0) await dismissFlowOnboardingPopup(tab.id);
      await closeOverlays();
      if (await readChipBatch() === requested) return { ok: true, value: requested };
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const trigger = await evaluate(`(() => {
        const button = document.querySelector('button.settings-trigger-button');
        if (!button) return { ok: false };
        button.scrollIntoView({ block: 'center', inline: 'center' });
        const r = button.getBoundingClientRect();
        return r.width > 8 && r.height > 8 ? { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 } : { ok: false };
      })()`);
        if (!trigger.ok || trigger.x === void 0 || trigger.y === void 0) {
          await new Promise((resolve) => setTimeout(resolve, 220));
          continue;
        }
        await clickAt(trigger.x, trigger.y);
        await new Promise((resolve) => setTimeout(resolve, 350));
        const targetBtn = await evaluate(`((req) => {
        const norm = (s) => (s || '').replace(/\\s+/g, ' ').trim().toLowerCase();
        const panes = [...document.querySelectorAll('.cdk-overlay-pane')].filter((p) => p.getBoundingClientRect().width > 8);
        const btns = panes.flatMap((p) => [...p.querySelectorAll('button.mat-button-toggle-button, [role="radio"], button')])
          .filter((b) => b.getBoundingClientRect().width > 8 && b.getBoundingClientRect().height > 8);
        const batchBtns = btns.filter((b) => /^x[1-4]$/.test(norm(b.innerText)));
        if (!batchBtns.length) return { kind: 'no_counterpart' };
        const match = batchBtns.find((b) => norm(b.innerText) === 'x' + req);
        if (!match) return { kind: 'missing' };
        const checked = match.getAttribute('aria-pressed') === 'true'
          || match.getAttribute('aria-checked') === 'true'
          || match.classList.contains('mat-button-toggle-checked')
          || Boolean(match.closest('.mat-button-toggle-checked'));
        if (checked) return { kind: 'already' };
        const r = match.getBoundingClientRect();
        return { kind: 'click', x: r.left + r.width / 2, y: r.top + r.height / 2 };
      })(${JSON.stringify(requested)})`);
        if (targetBtn.kind === "already") {
          await closeOverlays();
          return { ok: true, value: requested };
        }
        if (targetBtn.kind === "no_counterpart") {
          await closeOverlays();
          throw bridgeError("NO_UI_COUNTERPART", `Flow batch control "x${requested}" not found.`, false);
        }
        if (targetBtn.kind !== "click" || targetBtn.x === void 0 || targetBtn.y === void 0) {
          await closeOverlays();
          continue;
        }
        await clickAt(targetBtn.x, targetBtn.y);
        await new Promise((resolve) => setTimeout(resolve, 260));
        const confirmed = await evaluate(`((req) => {
        const norm = (s) => (s || '').replace(/\\s+/g, ' ').trim().toLowerCase();
        const panes = [...document.querySelectorAll('.cdk-overlay-pane')].filter((p) => p.getBoundingClientRect().width > 8);
        const match = panes.flatMap((p) => [...p.querySelectorAll('button.mat-button-toggle-button, [role="radio"], button')])
          .find((b) => norm(b.innerText) === 'x' + req);
        if (!match) return false;
        return match.getAttribute('aria-pressed') === 'true'
          || match.getAttribute('aria-checked') === 'true'
          || match.classList.contains('mat-button-toggle-checked')
          || Boolean(match.closest('.mat-button-toggle-checked'));
      })(${JSON.stringify(requested)})`).catch(() => false);
        await closeOverlays();
        if (confirmed || await readChipBatch() === requested) return { ok: true, value: requested };
      }
      throw bridgeError("UI_NOT_READY", `Flow batch did not commit x${requested}.`, true);
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function bindRealtimeModelCached(tab, modelLabel, opts = {}) {
    const requested = modelLabel.trim();
    const urlOf = async () => tab.id === void 0 ? "" : (await chrome.tabs.get(tab.id).catch(() => void 0))?.url ?? "";
    if (tab.id !== void 0 && requested && hasFreshModelProof(tab.id, requested, await urlOf())) {
      return { ok: true, model: requested };
    }
    const result = await bindRealtimeModel(tab, modelLabel, opts);
    if (tab.id !== void 0) rememberModelProof({ tabId: tab.id, model: requested, url: await urlOf(), at: Date.now() });
    return result;
  }
  async function bindRealtimeModel(tab, modelLabel, opts = {}) {
    const requested = modelLabel.trim();
    if (tab.id === void 0 || !requested) {
      throw bridgeError("INVALID_VALUE", "Model requires an exact label.", false);
    }
    await ensureDesktopViewport(tab);
    const target = { tabId: tab.id };
    let debuggerOwned = false;
    const evaluate = async (expression) => {
      const response = await debuggerSendCommand(target, "Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (response.exceptionDetails) {
        throw bridgeError("UI_NOT_READY", response.exceptionDetails.text ?? "Flow DOM evaluation failed.", true);
      }
      return response.result?.value;
    };
    const clickAt = (x, y) => cdpClickAt(target, x, y, randomClickHoldMs());
    const chipText = () => evaluate(`(() => {
    const clean = (value) => (value || '')
      .replace(/arrow_drop_down/gi, ' ')
      .replace(/volume_up/gi, ' ')
      .replace(/\\s+/g, ' ')
      .trim();
    // Model identity is authoritative only on the parent Settings pane. A model
    // submenu lists every option at once, so distinguish the two by the number of
    // model entries: the Settings pane exposes exactly ONE model trigger
    // (aria-haspopup=menu), while the submenu shows many selectable options.
    // NOTE: Flow's Settings pane no longer always renders a standalone
    // "H\xECnh \u1EA3nh/Video" mode button (the composer modality now comes from aspect
    // ratio / resolution / duration chips), so requiring a mode button here made
    // chipText() silently return '' and every model switch fail with "chip: none".
    const panes = [...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"]')];
    const settingsPane = panes.find((root) => {
      const buttons = [...root.querySelectorAll('button')];
      const modelButtons = buttons.filter((button) => button.getAttribute('aria-haspopup') === 'menu'
        && /banana|veo|omni|imagen/i.test(clean(button.innerText)));
      // Exactly one model trigger => a Settings pane, not the model submenu.
      if (modelButtons.length !== 1) return false;
      // Guard against misreading the open model submenu, which lists options as
      // plain menuitems rather than a single aria-haspopup trigger.
      const optionCount = [...root.querySelectorAll('[role="menuitem"], [role="option"]')]
        .map((el) => clean(el.innerText))
        .filter((text) => /banana|veo|omni|imagen/i.test(text)).length;
      return optionCount < 2;
    });
    const btn = settingsPane && [...settingsPane.querySelectorAll('button')]
      .find((button) => button.getAttribute('aria-haspopup') === 'menu'
        && /banana|veo|omni|imagen/i.test(clean(button.innerText)));
    return btn ? clean(btn.innerText) : '';
  })()`);
    const closeModelMenu = async () => {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const count = await evaluate(`[...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"]')].filter((x)=>{const r=x.getBoundingClientRect();return r.width>2&&r.height>2}).length`).catch(() => 0);
        if (!count) break;
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
          type: "keyDown",
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27
        }).catch(() => void 0);
        await debuggerSendCommand(target, "Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27
        }).catch(() => void 0);
        await new Promise((resolve) => setTimeout(resolve, 160));
      }
    };
    const listModelOptions = () => evaluate(`(() => {
    const clean = (value) => (value || '')
      .replace(/arrow_drop_down/gi, ' ')
      .replace(/volume_up/gi, ' ')
      .replace(/\\s+/g, ' ')
      .trim();
    const panes = [...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"], [role="listbox"]')];
    const modelPane = panes.find((root) => {
      const texts = [...root.querySelectorAll('[role="menuitem"], [role="option"], button')].map((el) => clean(el.innerText));
      return texts.filter((text) => /banana|veo|omni|imagen/i.test(text)).length >= 2
        && !texts.some((text) => /^x[1-4]$/i.test(text));
    });
    const nodes = modelPane ? [...modelPane.querySelectorAll('[role="menuitem"], [role="option"], button')] : [];
    return nodes
      .filter((el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true')
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: clean(el.innerText),
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
          w: r.width,
          h: r.height,
        };
      })
      .filter((o) => o.w > 8 && o.h > 8 && o.text && /banana|veo|omni|imagen/i.test(o.text) && !/\b(?:upgrade|n\xE2ng c\u1EA5p)\b/i.test(o.text));
  })()`);
    try {
      let reused = false;
      try {
        const session = await acquireFlowDebuggerSession(target);
        debuggerOwned = session.owned;
        reused = session.reused;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw bridgeError("UI_NOT_READY", `Cannot attach debugger to switch model: ${message}`, true);
      }
      if (!reused) await ensureInputReachable(target);
      if (!reused && tab.id !== void 0) await dismissFlowOnboardingPopup(tab.id);
      {
        let triggerReady = false;
        for (let wait = 0; wait < 40; wait += 1) {
          triggerReady = Boolean(await evaluate(
            `(() => {
            if (!(document.readyState === 'complete')) return false;
            const visible = () => [...document.querySelectorAll('button.settings-trigger-button')].some((b) => { const r = b.getBoundingClientRect(); return r.width > 8 && r.height > 8; });
            if (visible()) return true;
            const backBtn = document.querySelector('flow-agent-panel button[aria-label="Quay l\u1EA1i"], flow-agent-panel button[aria-label="Back"]');
            if (backBtn && backBtn.getBoundingClientRect().width > 0) backBtn.click();
            const closeBtn = [...document.querySelectorAll('flow-agent-panel button')].find((b) => /right_panel_close/i.test(b.innerText || '') || /^(\u0111\xF3ng|close)$/i.test((b.getAttribute('aria-label') || '').trim()));
            if (closeBtn && closeBtn.getBoundingClientRect().width > 0) closeBtn.click();
            const agentSwitch = [...document.querySelectorAll('button.switch, button[aria-label*="T\xE1c nh\xE2n"], button[aria-label*="Flow Agent" i]')].find((b) => (b.classList.contains('checked') || b.getAttribute('aria-checked') === 'true') && b.getBoundingClientRect().width > 0);
            if (agentSwitch) agentSwitch.click();
            return visible() || !!document.querySelector('button.settings-trigger-button');
          })()`
          ).catch(() => false));
          if (triggerReady) break;
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        if (!triggerReady) {
          throw bridgeError(
            "UI_NOT_READY",
            `Flow composer Settings trigger did not mount before model switch "${requested}" (page not ready). Likely mid-navigation (e.g. Extend /edit editor still loading).`,
            true
          );
        }
      }
      await closeModelMenu();
      let chip = "";
      let lastObservedChip = "";
      const rememberChip = (value) => {
        chip = value;
        if (value) lastObservedChip = value;
        return value;
      };
      const seenOptions = /* @__PURE__ */ new Set();
      for (let switchAttempt = 0; switchAttempt < 3; switchAttempt += 1) {
        rememberChip(await chipText());
        if (composerChipMatchesRequestedModel(chip, requested)) {
          return { ok: true, model: requested };
        }
        if (switchAttempt > 0) {
          await closeModelMenu();
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
        let opened = false;
        for (let attempt = 0; attempt < 3 && !opened; attempt += 1) {
          rememberChip(await chipText());
          if (composerChipMatchesRequestedModel(chip, requested)) {
            return { ok: true, model: requested };
          }
          const trigger = await evaluate(`(() => {
        const allBtns = [...document.querySelectorAll('button.settings-trigger-button')];
        const btn = allBtns.find((b) => { const br = b.getBoundingClientRect(); return br.width > 8 && br.height > 8; }) || allBtns[0];
        if (!btn) return { exists: false, hasGeom: false };
        btn.scrollIntoView({ block: 'center', inline: 'center' });
        const r = btn.getBoundingClientRect();
        return (r.width && r.height)
          ? { exists: true, hasGeom: true, x: r.left + r.width / 2, y: r.top + r.height / 2 }
          : { exists: true, hasGeom: false };
      })()`);
          if (!trigger.exists) {
            await new Promise((resolve) => setTimeout(resolve, 250));
            continue;
          }
          if (trigger.hasGeom && trigger.x !== void 0 && trigger.y !== void 0) {
            await clickAt(trigger.x, trigger.y);
          } else {
            await evaluate(`(()=>{const all=[...document.querySelectorAll('button.settings-trigger-button')];const b=all.find((x)=>{const r=x.getBoundingClientRect();return r.width>8&&r.height>8})||all[0];if(!b)return false;b.click();return true})()`);
          }
          await new Promise((resolve) => setTimeout(resolve, 500));
          opened = Boolean(await evaluate(`(()=>{const clean=(v)=>(v||'').replace(/\\s+/g,' ').trim();return [...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"]')].some((root)=>{const modelBtns=[...root.querySelectorAll('button')].filter((b)=>b.getAttribute('aria-haspopup')==='menu'&&/banana|veo|omni|imagen/i.test(clean(b.innerText)));if(modelBtns.length!==1)return false;const opts=[...root.querySelectorAll('[role="menuitem"],[role="option"]')].map((el)=>clean(el.innerText)).filter((t)=>/banana|veo|omni|imagen/i.test(t)).length;return opts<2})})()`));
        }
        if (!opened) {
          continue;
        }
        const wantsImage = /banana|imagen/i.test(requested) || opts.kind === "t2i";
        const wantsVideo = !wantsImage && (/veo|omni/i.test(requested) || ["t2v", "i2v", "reference", "interpolation", "extend"].includes(String(opts.kind || "")));
        if (wantsImage || wantsVideo) {
          const targetRadio = await evaluate(`(() => {
        const panes = [...document.querySelectorAll('.cdk-overlay-pane, [role="menu"][data-state="open"]')].filter(p => p.getBoundingClientRect().width > 0);
        const radios = panes.flatMap(p => [...p.querySelectorAll('button[role="radio"],[role="tab"]')]);
        const re = ${wantsVideo ? "/\\bVideo\\b/i" : "/\\b(Image|H\xECnh \u1EA3nh|\u1EA2nh)\\b/i"};
        const targetBtn = radios.find(b => re.test((b.innerText || b.getAttribute('aria-label') || '').trim()) && b.getBoundingClientRect().width > 0 && !b.disabled);
        if (!targetBtn) return { ok: false };
        const active = targetBtn.getAttribute('aria-checked') === 'true' || targetBtn.getAttribute('aria-selected') === 'true' || targetBtn.classList.contains('active');
        if (active) return { ok: false };
        const r = targetBtn.getBoundingClientRect();
        return r.width > 8 && r.height > 8 ? { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 } : { ok: false };
      })()`).catch(() => ({ ok: false }));
          if (targetRadio.ok && targetRadio.x !== void 0 && targetRadio.y !== void 0) {
            await clickAt(targetRadio.x, targetRadio.y);
            await new Promise((resolve) => setTimeout(resolve, 450));
          }
        }
        rememberChip(await chipText());
        if (composerChipMatchesRequestedModel(chip, requested)) {
          await closeModelMenu();
          return { ok: true, model: requested };
        }
        let options = await listModelOptions();
        for (const option of options) seenOptions.add(option.text);
        let item = options.find((option) => flowModelOptionMatchesRequested(option.text, requested) && !/arrow_drop_down/i.test(option.text));
        if (!item) {
          const group = await evaluate(`(() => {
        const clean = (value) => (value || '').replace(/\\s+/g, ' ').trim();
        const roots = [...document.querySelectorAll('.cdk-overlay-pane, [role="menu"], [role="listbox"]')];
        const btn = roots
          .flatMap((root) => [...root.querySelectorAll('button')])
          .find((b) => {
            const aria = (b.getAttribute('aria-label') || '').toLowerCase();
            const text = clean(b.innerText);
            return b.getAttribute('aria-haspopup') === 'menu'
              && (aria.includes('m\xF4 h\xECnh') || aria.includes('model') || /banana|veo|omni|imagen/i.test(text));
          });
        if (!btn) return { ok: false };
        btn.scrollIntoView({ block: 'center', inline: 'center' });
        const r = btn.getBoundingClientRect();
        return r.width && r.height ? { ok: true, x: r.left + r.width / 2, y: r.top + r.height / 2 } : { ok: false };
      })()`);
          if (!group.ok || group.x === void 0 || group.y === void 0) {
            continue;
          }
          await clickAt(group.x, group.y);
          await new Promise((resolve) => setTimeout(resolve, 400));
          options = await listModelOptions();
          for (const option of options) seenOptions.add(option.text);
          item = options.find((option) => flowModelOptionMatchesRequested(option.text, requested) && !/arrow_drop_down/i.test(option.text));
        }
        if (!item) {
          continue;
        }
        await clickAt(item.x, item.y);
        await new Promise((resolve) => setTimeout(resolve, 400));
        for (let tick = 0; tick < 8; tick += 1) {
          rememberChip(await chipText());
          if (composerChipMatchesRequestedModel(chip, requested)) {
            await closeModelMenu();
            return { ok: true, model: requested };
          }
          if (tick < 7) await new Promise((resolve) => setTimeout(resolve, 250));
        }
        await closeModelMenu();
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
      const effectiveChip = chip || lastObservedChip || "";
      if (opts.kind === "extend") {
        const extendChip = effectiveChip || await chipText().catch(() => "");
        const verdict = resolveExtendModelCommit({ requested, chip: extendChip, options: [...seenOptions] });
        await closeModelMenu().catch(() => void 0);
        if (verdict.ok) {
          console.info(`[FlowGraph Sync] Extend model "${requested}" not offered by Flow; using committed "${verdict.model}".`);
          return { ok: true, model: verdict.model, substituted: verdict.substituted };
        }
        throw bridgeError("INVALID_MODEL", verdict.message, true);
      }
      if (flowModelOptionMatchesRequested("Nano Banana Pro", requested)) {
        const proOffered = [...seenOptions].some((opt) => flowModelOptionMatchesRequested(opt, "Nano Banana Pro") && !/\bultra\b/i.test(opt));
        if (!proOffered && composerChipMatchesRequestedModel(effectiveChip, "Nano Banana 2")) {
          await closeModelMenu().catch(() => void 0);
          return { ok: true, model: "Nano Banana 2", substituted: true };
        }
        if (!proOffered && [...seenOptions].some((opt) => flowModelOptionMatchesRequested(opt, "Nano Banana 2"))) {
          await releaseFlowDebuggerSession(target, debuggerOwned);
          debuggerOwned = false;
          const fallback = await bindRealtimeModel(tab, "Nano Banana 2", opts);
          return { ok: true, model: fallback.model, substituted: true };
        }
      }
      throw bridgeError(
        "INVALID_MODEL",
        `Flow model did not commit "${requested}" (chip: ${effectiveChip || "none"}).`,
        true
      );
    } finally {
      await releaseFlowDebuggerSession(target, debuggerOwned);
    }
  }
  async function forwardSyncWrite(request) {
    const payload = request.payload ?? {};
    const requestedProjectId = typeof payload.projectId === "string" ? payload.projectId : void 0;
    if (!requestedProjectId) {
      return makeError(request.requestId, "PROJECT_REQUIRED", "Realtime sync requires an explicit projectId.", false);
    }
    const tab = await findFlowTab(requestedProjectId);
    if (!tab?.id) return makeError(request.requestId, "NO_FLOW_TAB", "No Google Flow tab is open.", false);
    await ensureFlowContentScript(tab.id);
    const tabProjectId = projectIdFromUrl(tab.url ?? "");
    if (!tabProjectId || tabProjectId !== requestedProjectId) {
      return makeError(
        request.requestId,
        "PROJECT_MISMATCH",
        `Flow tab project ${tabProjectId ?? "none"} does not match sync project ${requestedProjectId}.`,
        false
      );
    }
    if ((tab.url ?? "").includes("/edit/") || (tab.url ?? "").includes("/scene/")) {
      return makeError(
        request.requestId,
        "UI_NOT_READY",
        "Flow tab is currently on an editor/scene sub-view without a project composer.",
        false
      );
    }
    if (request.type === "FLOWGRAPH_SYNC_SET_MODE") {
      try {
        const releaseUi2 = await generationUiMutex.acquire();
        try {
          return makeResponse(request.requestId, await bindRealtimeMode(tab, payload.value));
        } finally {
          releaseUi2();
        }
      } catch (error) {
        const normalized = normalizeError(error);
        return makeError(request.requestId, normalized.code, normalized.message, normalized.retryable, normalized.reason);
      }
    }
    if (request.type === "FLOWGRAPH_SYNC_SET_MODEL") {
      try {
        const releaseUi2 = await generationUiMutex.acquire();
        try {
          return makeResponse(request.requestId, await bindRealtimeModel(tab, String(payload.value ?? "")));
        } finally {
          releaseUi2();
        }
      } catch (error) {
        const normalized = normalizeError(error);
        return makeError(request.requestId, normalized.code, normalized.message, normalized.retryable, normalized.reason);
      }
    }
    if (request.type === "FLOWGRAPH_SYNC_SET_DURATION") {
      try {
        const releaseUi2 = await generationUiMutex.acquire();
        try {
          return makeResponse(request.requestId, await bindRealtimeDuration(tab, payload.value));
        } finally {
          releaseUi2();
        }
      } catch (error) {
        const normalized = normalizeError(error);
        return makeError(request.requestId, normalized.code, normalized.message, normalized.retryable, normalized.reason);
      }
    }
    if (SYNC_FOREGROUND_TYPES.has(request.type) && !tab.active) {
    }
    if (request.type === "FLOWGRAPH_SYNC_START_FRAME") {
      const mediaId = typeof payload.value?.mediaId === "string" ? String(payload.value.mediaId) : "";
      try {
        const releaseUi2 = await generationUiMutex.acquire();
        try {
          return makeResponse(request.requestId, await bindRealtimeStartImage(tab, mediaId));
        } finally {
          releaseUi2();
        }
      } catch (error) {
        const normalized = normalizeError(error);
        return makeError(request.requestId, normalized.code, normalized.message, normalized.retryable, normalized.reason);
      }
    }
    if (request.type === "FLOWGRAPH_SYNC_END_FRAME") {
      const mediaId = typeof payload.value?.mediaId === "string" ? String(payload.value.mediaId) : "";
      try {
        const releaseUi2 = await generationUiMutex.acquire();
        try {
          return makeResponse(request.requestId, await bindRealtimeEndImage(tab, mediaId));
        } finally {
          releaseUi2();
        }
      } catch (error) {
        const normalized = normalizeError(error);
        return makeError(request.requestId, normalized.code, normalized.message, normalized.retryable, normalized.reason);
      }
    }
    if (request.type === "FLOWGRAPH_SYNC_REFERENCE_MEDIA") {
      const values = Array.isArray(payload.value) ? payload.value.filter((value) => typeof value === "object" && value !== null && typeof value.mediaId === "string") : [];
      try {
        const releaseUi2 = await generationUiMutex.acquire();
        try {
          return makeResponse(request.requestId, await bindRealtimeReferenceMedia(tab, values));
        } finally {
          releaseUi2();
        }
      } catch (error) {
        const normalized = normalizeError(error);
        return makeError(request.requestId, normalized.code, normalized.message, normalized.retryable, normalized.reason);
      }
    }
    if (request.type === "FLOWGRAPH_SYNC_BIND_MEDIA") {
      return makeError(
        request.requestId,
        "NO_UI_COUNTERPART",
        `${request.type} has no verified standalone Google Flow UI adapter yet.`,
        false
      );
    }
    const forwarded = {
      ...request,
      requestId: `sw:${request.requestId ?? crypto.randomUUID()}`,
      payload: { ...payload, tabId: tab.id }
    };
    const releaseUi = await generationUiMutex.acquire();
    try {
      const reply = await timeoutable(
        chrome.tabs.sendMessage(tab.id, forwarded),
        SYNC_WRITE_TIMEOUT_MS
      ).catch((err) => {
        return { ok: false, code: "SYNC_TIMEOUT", message: err?.message || "Sync write timed out." };
      });
      return reply?.ok ? makeResponse(request.requestId, reply) : makeResponse(request.requestId, { ok: false, code: reply?.code ?? "UI_NOT_READY", message: reply?.message ?? "Sync write not ready" });
    } finally {
      releaseUi();
    }
  }
  chrome.runtime.onInstalled.addListener(() => {
    console.info("FlowGraph Extension installed");
  });
  var ONE_WAY_BROADCAST_TYPES = /* @__PURE__ */ new Set([
    "FLOWGRAPH_EVENT",
    "FLOWGRAPH_GENERATE_PROGRESS",
    "FLOWGRAPH_FOCUS_TELEMETRY"
  ]);
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (sender?.id && chrome.runtime?.id && sender.id !== chrome.runtime.id) {
      return false;
    }
    let responded = false;
    const safeSendResponse = (response) => {
      if (responded) return;
      responded = true;
      try {
        sendResponse(response);
      } catch {
      }
    };
    const untrustedTab = isUntrustedTabSender(sender, chrome.runtime?.id);
    const isTrustedFlowOrigin = (candidate) => {
      if (!candidate || !isFlowUrl(candidate)) return false;
      try {
        const parsed = new URL(candidate);
        if (parsed.protocol !== "https:") return false;
        const h = parsed.hostname.toLowerCase();
        return h === "flow.google.com" || h === "www.flow.google.com" || h === "labs.google" && parsed.pathname.startsWith("/fx");
      } catch {
        return false;
      }
    };
    const isTopFrame = sender?.frameId === void 0 || sender.frameId === 0;
    const isTrustedFlowTabSender = isTopFrame && Boolean(sender?.tab) && isTrustedFlowOrigin(sender.url ?? sender.tab?.url) && (!sender.url || isTrustedFlowOrigin(sender.url));
    if (isSyncRelayMessage(message)) {
      const request2 = message;
      if (SYNC_WRITE_TYPES.has(request2.type)) {
        if (untrustedTab) {
          safeSendResponse(makeError(
            request2.requestId ?? "untrusted",
            "FORBIDDEN",
            "Privileged FlowGraph sync writes are restricted to extension pages.",
            false
          ));
          return false;
        }
        void withProviderFocusTelemetry2(
          focusTelemetryAction(request2.type),
          request2.requestId,
          sender,
          () => forwardSyncWrite(request2)
        ).then(safeSendResponse).catch((err) => {
          safeSendResponse(makeError(
            request2.requestId ?? "sync",
            "SYNC_FAILED",
            err instanceof Error ? err.message : String(err),
            true
          ));
        });
        return true;
      }
      if (!SYNC_RELAY_TYPES.has(request2.type)) return false;
      const trustedRelaySender = !untrustedTab || isTrustedFlowTabSender;
      if (!trustedRelaySender) return false;
      const notification = message;
      void chrome.runtime.sendMessage({ type: request2.type, requestId: `sw:sync:${request2.requestId ?? "notification"}`, payload: notification.payload }).catch(() => {
      });
      return false;
    }
    if (message?.type === "FLOWGRAPH_CONTENT_ONBOARDING_DETECTED") {
      const tabId = sender?.tab?.id;
      if (!isTrustedFlowTabSender || typeof tabId !== "number") {
        return false;
      }
      void dismissFlowOnboardingPopup(tabId).then((dismissed) => safeSendResponse({ ok: true, dismissed })).catch(() => safeSendResponse({ ok: false }));
      return true;
    }
    const request = message;
    if (request?.type && ONE_WAY_BROADCAST_TYPES.has(request.type)) {
      return false;
    }
    if (request?.type?.startsWith("FLOWGRAPH_")) {
      if (untrustedTab) {
        safeSendResponse(makeError(
          request.requestId ?? "untrusted",
          "FORBIDDEN",
          "Privileged FlowGraph bridge requests are restricted to extension pages.",
          false
        ));
        return false;
      }
      const task = () => handleRequest(request);
      void (FOCUS_TELEMETRY_REQUEST_TYPES.has(request.type) ? withProviderFocusTelemetry2(focusTelemetryAction(request.type), request.requestId, sender, task) : task()).then(safeSendResponse).catch((err) => {
        safeSendResponse(makeError(
          request.requestId ?? "bridge",
          "BRIDGE_ERROR",
          err instanceof Error ? err.message : String(err),
          true
        ));
      });
      return true;
    }
    return false;
  });
  chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
    if (!changeInfo.url && changeInfo.status !== "complete") return;
    const url = tab?.url ?? changeInfo.url ?? "";
    if (changeInfo.status === "complete" && typeof _tabId === "number" && isFlowGoogleOrigin(url)) {
      void dismissFlowOnboardingPopup(_tabId);
    }
    if (isFlowUrl(url) || changeInfo.status === "complete") void broadcastCurrentFlow();
  });
  chrome.tabs.onActivated.addListener(() => {
    void broadcastCurrentFlow();
  });
})();
