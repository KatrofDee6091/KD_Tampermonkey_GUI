

// ==UserScript==
// @name         Reusable GUI Library - Test
// @namespace    MyTampermonkey
// @version      1.0
// @description  Reusable GUI components
// @match        *://*/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

class GUIManager {

    constructor(options = {}) {

        this.options = {
            title: options.title || "My GUI",
            width: options.width || "350px",
            height: options.height || "auto",
            position: options.position || "top-right"
        };

        this.state = {
            minimized: false,
            maximized: false
        };

        // Create host
        this.host = document.createElement("div");
        this.host.id = "my-tampermonkey-gui";

        this.shadow = this.host.attachShadow({
            mode: "open"
        });

        this.addStyles();

        // Create panel
        this.panel = document.createElement("div");
        this.panel.className = "panel";

        // Header
        this.header = document.createElement("div");
        this.header.className = "header";

        this.titleElement = document.createElement("span");
        this.titleElement.textContent = this.options.title;

        // Header controls
        this.controls = document.createElement("div");
        this.controls.className = "controls";

        this.minimizeButton = document.createElement("button");
        this.minimizeButton.textContent = "−";
        this.minimizeButton.title = "Minimize";

        this.maximizeButton = document.createElement("button");
        this.maximizeButton.textContent = "□";
        this.maximizeButton.title = "Maximize";

        this.closeButton = document.createElement("button");
        this.closeButton.textContent = "×";
        this.closeButton.title = "Close";

        this.controls.append(
            this.minimizeButton,
            this.maximizeButton,
            this.closeButton
        );

        this.header.append(
            this.titleElement,
            this.controls
        );

        // Content
        this.content = document.createElement("div");
        this.content.className = "content";

        this.panel.append(
            this.header,
            this.content
        );

        this.shadow.appendChild(this.panel);

        // Add GUI to webpage
        document.body.appendChild(this.host);

        // Initial position
        this.setPosition(this.options.position);

        // Event listeners
        this.minimizeButton.addEventListener("click", () => {
            this.minimize();
        });

        this.maximizeButton.addEventListener("click", () => {
            this.maximize();
        });

        this.closeButton.addEventListener("click", () => {
            this.hide();
        });

        // Dragging
        this.enableDragging();
    }



    // =====================================
    // STYLES
    // =====================================

    
	addStyles() {

		const style = document.createElement("style");

		style.textContent = `

			:host {
				all: initial;
				font-family: Arial, sans-serif;
				color: #eeeeee;
			}

			.panel {
				position: fixed;
				width: ${this.options.width};
				height: ${this.options.height};
				max-width: calc(100vw - 20px);
				max-height: calc(100vh - 20px);
				overflow: hidden;

				background: #202020;
				border: 1px solid #444;
				border-radius: 8px;
				box-shadow: 0 5px 20px #0008;

				z-index: 2147483647;
				font-size: 14px;

				display: flex;
				flex-direction: column;
			}

			/* HEADER */

			.header {
				display: flex;
				justify-content: space-between;
				align-items: center;

				padding: 12px;
				background: #303030;
				border-bottom: 1px solid #444;

				font-weight: bold;
				cursor: move;
				user-select: none;

				flex-shrink: 0;
			}

			.controls {
				display: flex;
				gap: 5px;
			}

			.controls button {
				background: transparent;
				color: white;
				border: none;
				font-size: 20px;
				cursor: pointer;
			}

			.controls button:hover {
				color: #4da3ff;
			}

			/* CONTENT */

			.content {
				padding: 12px;

				display: flex;
				flex-direction: column;
				gap: 12px;

				overflow: auto;
				min-height: 0;
				flex: 1;
			}

			/* COMPONENT */

			.component {
				display: flex;
				flex-direction: column;
				gap: 5px;
				min-width: 0;
			}

			.component label {
				color: #cccccc;
				font-size: 13px;
			}

			button, input, select {
				box-sizing: border-box;
				font-family: inherit;
				font-size: 13px;
			}

			.gui-button {
				padding: 9px;
				color: white;
				background: #1677d2;
				border: none;
				border-radius: 4px;
				cursor: pointer;
			}

			.gui-button:hover {
				background: #298be8;
			}

			.gui-input, .gui-select {
				width: 100%;
				padding: 8px;
				color: white;
				background: #333;
				border: 1px solid #555;
				border-radius: 4px;
			}

			.checkbox-row, .radio-row {
				display: flex;
				align-items: center;
				gap: 8px;
			}

			/* SLIDER */

			.slider-row {
				display: flex;
				align-items: center;
				gap: 10px;
			}

			.gui-slider {
				flex: 1;
				min-width: 0;
				cursor: pointer;
			}

			.slider-value {
				min-width: 55px;
				text-align: right;
				color: #4da3ff;
				font-family: monospace;
			}

			/* CONTAINER */

			.gui-container {
				display: flex;
				min-width: 0;
				min-height: 0;
				gap: 10px;
			}

			.gui-container.vertical {
				flex-direction: column;
			}

			.gui-container.horizontal {
				flex-direction: row;
				align-items: flex-start;
			}

			.gui-container.scroll-x {
				overflow-x: auto;
			}

			.gui-container.scroll-y {
				overflow-y: auto;
			}

			.gui-container > .component {
				flex: 0 0 auto;
			}

			/* TABS */

			.tabs {
				display: flex;
				gap: 4px;
				border-bottom: 1px solid #555;
			}

			.tab-button {
				padding: 8px 12px;
				background: #333;
				color: white;
				border: none;
				cursor: pointer;
			}

			.tab-button.active {
				background: #1677d2;
			}

			.tab-content {
				display: none;
				padding-top: 12px;
			}

			.tab-content.active {
				display: flex;
				flex-direction: column;
				gap: 12px;
			}

			/* PANEL STATES */

			.panel.minimized .content {
				display: none;
			}

			.panel.maximized {
				inset: 0 !important;
				width: 100vw !important;
				height: 100vh !important;
				max-width: none !important;
				max-height: none !important;
				border-radius: 0;
			}

		`;

		this.shadow.appendChild(style);
	}

    // =====================================
    // PANEL MANAGEMENT
    // =====================================

    
	setPosition(position) {

		const positions = {
			"top-left": {
				top: "10px",
				left: "10px"
			},

			"top-right": {
				top: "10px",
				right: "10px"
			},

			"bottom-left": {
				bottom: "10px",
				left: "10px"
			},

			"bottom-right": {
				bottom: "10px",
				right: "10px"
			}
		};

		const selected =
			positions[position] || positions["top-right"];

		Object.assign(this.panel.style, {
			top: "auto",
			right: "auto",
			bottom: "auto",
			left: "auto",
			...selected
		});
	}


	enableDragging() {

		let dragging = false;
		let offsetX = 0;
		let offsetY = 0;

		this.header.addEventListener("pointerdown", (event) => {

			// Don't drag when clicking panel controls
			if (event.target.closest("button")) {
				return;
			}

			if (this.state.maximized) {
				return;
			}

			dragging = true;

			const rect = this.panel.getBoundingClientRect();

			offsetX = event.clientX - rect.left;
			offsetY = event.clientY - rect.top;

			this.panel.style.left = rect.left + "px";
			this.panel.style.top = rect.top + "px";

			this.panel.style.right = "auto";
			this.panel.style.bottom = "auto";

			this.header.setPointerCapture(event.pointerId);

			event.preventDefault();
		});

		this.header.addEventListener("pointermove", (event) => {

			if (!dragging) return;

			const rect = this.panel.getBoundingClientRect();

			const maxX = Math.max(0, window.innerWidth - rect.width);
			const maxY = Math.max(0, window.innerHeight - rect.height);

			const x = Math.max(
				0,
				Math.min(event.clientX - offsetX, maxX)
			);

			const y = Math.max(
				0,
				Math.min(event.clientY - offsetY, maxY)
			);

			this.panel.style.left = x + "px";
			this.panel.style.top = y + "px";
		});

		const stopDragging = () => {
			dragging = false;
		};

		this.header.addEventListener("pointerup", stopDragging);
		this.header.addEventListener("pointercancel", stopDragging);
	}


	show() {
		this.host.style.display = "block";
	}


	hide() {
		this.host.style.display = "none";
	}


	toggle() {

		this.host.style.display =
			this.host.style.display === "none"
				? "block"
				: "none";
	}


	setTitle(title) {
		this.titleElement.textContent = title;
	}


	minimize() {

		this.state.minimized = !this.state.minimized;

		this.panel.classList.toggle(
			"minimized",
			this.state.minimized
		);

		this.minimizeButton.textContent =
			this.state.minimized ? "+" : "−";

		this.minimizeButton.title =
			this.state.minimized ? "Restore" : "Minimize";
	}


	maximize() {

		if (!this.state.maximized) {

			// Save original panel dimensions and position
			this.previousStyle = {
				width: this.panel.style.width,
				height: this.panel.style.height,
				maxWidth: this.panel.style.maxWidth,
				maxHeight: this.panel.style.maxHeight,
				top: this.panel.style.top,
				right: this.panel.style.right,
				bottom: this.panel.style.bottom,
				left: this.panel.style.left
			};

			this.state.maximized = true;
			this.panel.classList.add("maximized");

			this.maximizeButton.textContent = "❐";
			this.maximizeButton.title = "Restore";

		} else {

			// Restore original dimensions and position
			Object.assign(
				this.panel.style,
				this.previousStyle
			);

			this.state.maximized = false;
			this.panel.classList.remove("maximized");

			this.maximizeButton.textContent = "□";
			this.maximizeButton.title = "Maximize";
		}
	}



    // =====================================
    // HELPER
    // =====================================

    createComponent(label, parent) {

        const wrapper = document.createElement("div");
        wrapper.className = "component";

        if (label) {
            const labelElement = document.createElement("label");
            labelElement.textContent = label;
            wrapper.appendChild(labelElement);
        }

        parent.appendChild(wrapper);

        return wrapper;
    }


    // =====================================
    // BUTTON
    // =====================================

    addButton(options = {}, parent = this.content) {

        const wrapper = this.createComponent(
            "",
            parent
        );

        const button = document.createElement("button");

        button.className = "gui-button";
        button.textContent = options.label || "Button";

        button.addEventListener("click", () => {
            if (options.onClick) {
                options.onClick(button);
            }
        });

        wrapper.appendChild(button);

        return {
            element: button,

            setText(text) {
                button.textContent = text;
            },

            setDisabled(value) {
                button.disabled = value;
            }
        };
    }


    // =====================================
    // INPUT
    // =====================================

    addInput(options = {}, parent = this.content) {

        const wrapper = this.createComponent(
            options.label || "",
            parent
        );

        const input = document.createElement("input");

        input.className = "gui-input";
        input.type = options.type || "text";
        input.value = options.value ?? "";
        input.placeholder = options.placeholder || "";

        input.addEventListener("input", () => {
            if (options.onChange) {
                options.onChange(input.value);
            }
        });

        wrapper.appendChild(input);

        return {
            element: input,

            getValue() {
                return input.value;
            },

            setValue(value) {
                input.value = value;
            }
        };
    }


    // =====================================
    // CHECKBOX
    // =====================================

    addCheckbox(options = {}, parent = this.content) {

        const wrapper = this.createComponent(
            "",
            parent
        );

        const row = document.createElement("div");
        row.className = "checkbox-row";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = options.checked ?? false;

        const label = document.createElement("label");
        label.textContent = options.label || "Checkbox";

        checkbox.addEventListener("change", () => {
            if (options.onChange) {
                options.onChange(checkbox.checked);
            }
        });

        row.append(checkbox, label);
        wrapper.appendChild(row);

        return {
            element: checkbox,

            getValue() {
                return checkbox.checked;
            },

            setValue(value) {
                checkbox.checked = Boolean(value);
            }
        };
    }


    // =====================================
    // DROPDOWN
    // =====================================

    addDropdown(options = {}, parent = this.content) {

        const wrapper = this.createComponent(
            options.label || "",
            parent
        );

        const select = document.createElement("select");
        select.className = "gui-select";

        (options.options || []).forEach(item => {

            const option = document.createElement("option");

            if (typeof item === "object") {
                option.value = item.value;
                option.textContent = item.label;
            } else {
                option.value = item;
                option.textContent = item;
            }

            select.appendChild(option);
        });

        if (options.value !== undefined) {
            select.value = options.value;
        }

        select.addEventListener("change", () => {
            if (options.onChange) {
                options.onChange(select.value);
            }
        });

        wrapper.appendChild(select);

        return {
            element: select,

            getValue() {
                return select.value;
            },

            setValue(value) {
                select.value = value;
            }
        };
    }


    // =====================================
    // RADIO
    // =====================================

    addRadio(options = {}, parent = this.content) {

        const wrapper = this.createComponent(
            options.label || "",
            parent
        );

        const groupName =
            "radio-" + Math.random().toString(36).slice(2);

        const radios = [];

        (options.options || []).forEach(item => {

            const value =
                typeof item === "object" ? item.value : item;

            const labelText =
                typeof item === "object" ? item.label : item;

            const row = document.createElement("div");
            row.className = "radio-row";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = groupName;
            radio.value = value;

            radio.checked = value === options.value;

            const label = document.createElement("label");
            label.textContent = labelText;

            radio.addEventListener("change", () => {
                if (radio.checked && options.onChange) {
                    options.onChange(radio.value);
                }
            });

            row.append(radio, label);
            wrapper.appendChild(row);

            radios.push(radio);
        });

        return {
            elements: radios,

            getValue() {
                const selected = radios.find(radio => radio.checked);
                return selected ? selected.value : null;
            },

            setValue(value) {
                radios.forEach(radio => {
                    radio.checked = radio.value === value;
                });
            }
        };
    }


    // =====================================
    // TABS
    // =====================================

    addTabs(options = {}, parent = this.content) {

        const wrapper = this.createComponent(
            options.label || "",
            parent
        );

        const tabs = document.createElement("div");
        tabs.className = "tabs";

        const panels = [];
        const buttons = [];

        const items = options.items || [];

        const activate = (index) => {

            buttons.forEach((button, i) => {
                button.classList.toggle("active", i === index);
            });

            panels.forEach((panel, i) => {
                panel.classList.toggle("active", i === index);
            });

            if (options.onChange) {
                options.onChange(index);
            }
        };

        items.forEach((item, index) => {

            const button = document.createElement("button");
            button.className = "tab-button";
            button.textContent = item.label;

            button.addEventListener("click", () => {
                activate(index);
            });

            tabs.appendChild(button);
            buttons.push(button);

            const panel = document.createElement("div");
            panel.className = "tab-content";

            wrapper.appendChild(panel);
            panels.push(panel);

            // Let the user build components inside each tab
            if (item.onCreate) {
                item.onCreate(panel);
            }
        });

        wrapper.insertBefore(tabs, wrapper.firstChild);

        if (items.length > 0) {
            activate(options.activeIndex ?? 0);
        }

        return {
            element: wrapper,

            setActive(index) {
                if (index >= 0 && index < panels.length) {
                    activate(index);
                }
            },

            getActive() {
                return panels.findIndex(panel =>
                    panel.classList.contains("active")
                );
            }
        };
    }

    // =====================================
    // CONTAINER
    // =====================================
    
	addContainer(options = {}, parent = this.content) {

		const container = document.createElement("div");

		const direction = options.direction || "vertical";

		if (!["vertical", "horizontal"].includes(direction)) {
			throw new Error("Invalid container direction");
		}

		container.className =
			"gui-container " + direction;

		container.style.gap = options.gap || "10px";

		container.style.width = options.width || "100%";

		container.style.height = options.height || "auto";

		// Scroll settings
		container.style.overflowX =
			options.scrollX ? "auto" : "hidden";

		container.style.overflowY =
			options.scrollY ? "auto" : "hidden";

		if (options.align) {
			container.style.alignItems = options.align;
		}

		if (options.justify) {
			container.style.justifyContent = options.justify;
		}

		parent.appendChild(container);

		return container;
	}

    // =====================================
    // SLIDER
    // =====================================
    
	addSlider(options = {}, parent = this.content) {

		const min = Number(options.min ?? 0);
		const max = Number(options.max ?? 100);
		const step = Number(options.step ?? 1);

		if (
			!Number.isFinite(min) ||
			!Number.isFinite(max) ||
			!Number.isFinite(step) ||
			step <= 0 ||
			max <= min
		) {
			throw new Error("Invalid slider configuration");
		}

		const initialValue = Number(options.value ?? min);

		if (!Number.isFinite(initialValue)) {
			throw new Error("Invalid slider initial value");
		}

		const wrapper = this.createComponent(
			options.label || "Slider",
			parent
		);

		const row = document.createElement("div");
		row.className = "slider-row";

		const slider = document.createElement("input");

		slider.type = "range";
		slider.className = "gui-slider";

		slider.min = min;
		slider.max = max;
		slider.step = step;

		const valueDisplay = document.createElement("span");
		valueDisplay.className = "slider-value";

		// Determine decimal display precision
		const decimalPlaces = Math.min(
			10,
			(String(step).split(".")[1] || "").length
		);

		const clamp = value => {
			const number = Number(value);

			if (!Number.isFinite(number)) {
				throw new Error("Invalid slider value");
			}

			const bounded = Math.max(min, Math.min(max, number));

			// Align value to the nearest valid step
			const steps = Math.round((bounded - min) / step);

			const result = min + steps * step;

			return Number(
				Math.min(max, Math.max(min, result)).toFixed(10)
			);
		};

		const updateDisplay = () => {

			valueDisplay.textContent =
				Number(slider.value).toFixed(decimalPlaces);
		};

		slider.value = clamp(initialValue);

		updateDisplay();

		slider.addEventListener("input", () => {

			updateDisplay();

			if (options.onChange) {
				options.onChange(Number(slider.value));
			}
		});

		row.append(slider, valueDisplay);
		wrapper.appendChild(row);

		return {

			element: slider,

			getValue() {
				return Number(slider.value);
			},

			setValue(value) {

				slider.value = clamp(value);
				updateDisplay();
			},

			setMin(value) {

				const next = Number(value);

				if (!Number.isFinite(next) || next >= max) {
					throw new Error("Invalid slider minimum");
				}

				slider.min = next;
				slider.value = clamp(slider.value);
				updateDisplay();
			},

			setMax(value) {

				const next = Number(value);

				if (!Number.isFinite(next) || next <= min) {
					throw new Error("Invalid slider maximum");
				}

				slider.max = next;
				slider.value = clamp(slider.value);
				updateDisplay();
			},

			setStep(value) {

				const next = Number(value);

				if (!Number.isFinite(next) || next <= 0) {
					throw new Error("Invalid slider step");
				}

				slider.step = next;
				updateDisplay();
			}
		};
	}

}


// =====================================
// TEST GUI
// =====================================


const gui = new GUIManager({
    title: "GUIManager v2.0",
    width: "450px",
    position: "top-right"
});


// =====================================
// VERTICAL CONTAINER
// =====================================

const vertical = gui.addContainer({
    direction: "vertical",
    gap: "12px"
});


// Button
gui.addButton({
    label: "Start",
    onClick: () => {
        console.log("Started!");
    }
}, vertical);


// Input
const username = gui.addInput({
    label: "Username",
    value: "Guest"
}, vertical);


// =====================================
// HORIZONTAL CONTAINER
// =====================================

const horizontal = gui.addContainer({
    direction: "horizontal",
    gap: "10px"
});


// Checkbox
const checkbox = gui.addCheckbox({
    label: "Enable",
    checked: true,
    onChange: value => {
        console.log("Enabled:", value);
    }
}, horizontal);


// Dropdown
const dropdown = gui.addDropdown({
    label: "Mode",
    options: ["Easy", "Normal", "Hard"],
    value: "Normal"
}, horizontal);


// =====================================
// SLIDER
// =====================================

const slider = gui.addSlider({
    label: "Volume",
    min: 0,
    max: 100,
    step: 0.01,
    value: 50.25,

    onChange: value => {
        console.log("Volume:", value);
    }
});


// =====================================
// HORIZONTAL SCROLL CONTAINER
// =====================================

const scrollContainer = gui.addContainer({
    direction: "horizontal",
    width: "100%",
    height: "80px",
    scrollX: true,
    scrollY: false,
    gap: "10px"
});

for (let i = 1; i <= 10; i++) {

    gui.addButton({
        label: "Button " + i
    }, scrollContainer);
}


// =====================================
// VERTICAL SCROLL CONTAINER
// =====================================

const verticalScroll = gui.addContainer({
    direction: "vertical",
    width: "100%",
    height: "120px",
    scrollY: true,
    scrollX: false,
    gap: "10px"
});

for (let i = 1; i <= 10; i++) {

    gui.addButton({
        label: "Item " + i
    }, verticalScroll);
}


// =====================================
// TEST VALUES
// =====================================

console.log("Username:", username.getValue());

console.log("Checkbox:", checkbox.getValue());

console.log("Dropdown:", dropdown.getValue());

console.log("Slider:", slider.getValue());


// =====================================
// GLOBAL ACCESS
// =====================================

window.GUIManager = GUIManager;
window.myGUI = gui;
window.mySlider = slider;

// Console testing:
// myGUI.minimize();
// myGUI.maximize();
// myGUI.show();
// myGUI.hide();
// myGUI.toggle();
//
// mySlider.setValue(75.50);
// mySlider.getValue();
