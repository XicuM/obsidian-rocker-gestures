import { Plugin } from 'obsidian';

// Rocker gestures, as in Vivaldi/Opera:
//   hold right, click left  -> back
//   hold left,  click right -> forward
// The second click of a rock never reaches the page, and neither does the context menu of a right
// button that took part in a rock. On Linux and macOS the context menu fires when the right button
// goes down, before we can know whether a rock follows, so it is held back and replayed on release.

const LEFT = 0, RIGHT = 2;
const LEFT_HELD = 1, RIGHT_HELD = 2; // MouseEvent.buttons bits

export default class RockerGestures extends Plugin {
	rightRocked = false;   // the current (or last) right press took part in a rock
	leftSwallowed = false; // the current left press was the rocking click: swallow its mouseup and click
	leftRocked = false;    // the current left press took part in a rock: swallow its click
	heldMenu: MouseEvent | null = null;
	replaying = false;

	onload() {
		this.listen(window);
		this.registerEvent(this.app.workspace.on('window-open', (_, win) => this.listen(win)));
	}

	listen(win: Window) {
		const opts = { capture: true };
		this.registerDomEvent(win, 'mousedown', e => this.onDown(e), opts);
		this.registerDomEvent(win, 'mouseup', e => this.onUp(e), opts);
		this.registerDomEvent(win, 'click', e => this.onClick(e), opts);
		this.registerDomEvent(win, 'auxclick', e => this.onClick(e), opts);
		this.registerDomEvent(win, 'contextmenu', e => this.onMenu(e), opts);
	}

	onDown(e: MouseEvent) {
		if (e.button === RIGHT) {
			this.rightRocked = false;
			this.heldMenu = null;
			if (e.buttons & LEFT_HELD) this.rock(e, 'app:go-forward');
		} else if (e.button === LEFT) {
			this.leftSwallowed = this.leftRocked = false;
			if (e.buttons & RIGHT_HELD) {
				this.leftSwallowed = true;
				this.rock(e, 'app:go-back');
			}
		}
	}

	rock(e: MouseEvent, command: string) {
		swallow(e);
		this.rightRocked = this.leftRocked = true;
		this.heldMenu = null;
		// Act on the pane under the pointer, like a browser acts on the tab you rock in.
		const target = e.target as Node;
		this.app.workspace.iterateAllLeaves(leaf => {
			if (leaf.view.containerEl.contains(target)) this.app.workspace.setActiveLeaf(leaf, { focus: false });
		});
		(this.app as unknown as { commands: { executeCommandById(id: string): boolean } })
			.commands.executeCommandById(command);
	}

	onUp(e: MouseEvent) {
		if (e.button === LEFT && this.leftSwallowed) swallow(e);
		if (e.button !== RIGHT) return;
		if (this.rightRocked) swallow(e);
		const menu = this.heldMenu;
		this.heldMenu = null;
		if (menu && !this.rightRocked) {
			this.replaying = true;
			try {
				menu.target.dispatchEvent(new MouseEvent('contextmenu', menu));
			} finally {
				this.replaying = false;
			}
		}
	}

	onClick(e: MouseEvent) {
		if ((e.button === LEFT && this.leftRocked) || (e.button === RIGHT && this.rightRocked)) swallow(e);
	}

	onMenu(e: MouseEvent) {
		if (this.replaying) return;
		if (this.rightRocked) return swallow(e);
		if (e.buttons & RIGHT_HELD) {
			// Linux/macOS: the menu comes with the press. Wait for the release to see if it rocks.
			swallow(e);
			this.heldMenu = e;
		}
	}
}

function swallow(e: Event) {
	e.preventDefault();
	e.stopImmediatePropagation();
}
