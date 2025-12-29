interface GlitchLetter {
    char: string;
    color: string;
    isSpecial: boolean;
}

interface GlitchOptions {
    container: string | null;
    chars: string;
    colors: string[];
    fontSize: number;
    charWidth: number;
    charHeight: number;
    updateSpeed: number;
    blendOver: boolean;
    backgroundColor: string;
    fullVignetteOpacity: number;
    sideVignettesOpacity: number;
    specialTexts: string[];
    specialTextColor: string;
}

interface VignetteOptions {
    fullVignetteOpacity: number;
    sideVignettesOpacity: number;
}

/**
 * Sets up the container element for the glitch effect.
 * Applies necessary CSS styles including background color, overflow, and positioning.
 *
 * @param {HTMLElement} container - The DOM element to be styled as the glitch effect container.
 * @param {string} bgColor - The background color to apply to the container (any valid CSS color value).
 * @returns {void} This function has no output.
 */
const setupContainer = (container: HTMLElement, bgColor: string): void => {
    container.style.cssText = `background:${bgColor};overflow:hidden;position:relative`;
};

/**
 * Creates and appends a canvas element to the specified parent container.
 * The canvas is configured for full-width/full-height display and assigned a default ID.
 *
 * @param {HTMLElement} parent - The parent DOM element to which the canvas will be appended.
 * @returns {HTMLCanvasElement} The created canvas element, ready for 2D rendering.
 */
const createCanvas = (parent: HTMLElement): HTMLCanvasElement => {
    // Create a new canvas element
    const canvas = document.createElement('canvas');

    // Assign a unique identifier for potential CSS targeting or debugging
    canvas.id = 'box';

    // Apply inline styles for responsive full-container coverage
    canvas.style.cssText = 'width:100%;height:100%;display:block';

    // Append canvas to the parent container for rendering
    parent.appendChild(canvas);

    // Return the canvas reference for immediate context acquisition
    return canvas;
};
/**
 * Creates a vignette overlay div element with specified visual properties.
 * Vignettes are used to create darkening or gradient effects around the edges of the container.
 *
 * @param {string} id - The unique ID to assign to the vignette element.
 * @param {string} background - CSS background property value (gradient, color, etc.).
 * @param {number} opacity - Opacity level of the vignette (0 = transparent, 1 = fully opaque).
 * @returns {HTMLDivElement} The created vignette div element.
 */
const createVignetteDiv = (id: string, background: string, opacity: number): HTMLDivElement => {
    const div = document.createElement('div');
    div.id = id;

    // Apply inline styles for responsive full-container coverage
    div.style.cssText = `
        position:absolute;
        top:0;
        left:0;
        width:100%;
        height:100%;
        pointer-events:none;
        opacity:${opacity};
        background:${background};
    `;

    return div;
};

/**
 * Adds vignette overlay elements to a parent container based on opacity options.
 * Creates two types of vignette effects if their respective opacity values are greater than 0.
 *
 * @param {HTMLElement} parent - The parent DOM element where vignettes will be appended.
 * @param {VignetteOptions} options - Configuration object containing vignette opacity settings.
 * @returns {void} This function has no output.
 */
const addVignettes = (parent: HTMLElement, options: VignetteOptions): void => {
    // Destructure opacity values from options for cleaner access
    const { fullVignetteOpacity, sideVignettesOpacity } = options;

    // Create full-screen radial vignette if opacity is greater than 0
    if (fullVignetteOpacity > 0) {
        const fullVignette = createVignetteDiv(
            'full-vignette',
            `radial-gradient(ellipse at center, rgba(0,0,0,0) 0%, rgba(0,0,0,0.7) 80%, rgba(0,0,0,1) 100%)`,
            fullVignetteOpacity // User-defined opacity level (0.0 to 1.0)
        );

        // Add to parent container for rendering
        parent.appendChild(fullVignette);
    }

    // Create side vignettes if opacity is greater than 0
    if (sideVignettesOpacity > 0) {
        const sideVignettes = createVignetteDiv(
            'side-vignettes',
            `linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.9) 100%)`,
            sideVignettesOpacity // User-defined opacity level (0.0 to 1.0)
        );

        // Add to parent container for rendering
        parent.appendChild(sideVignettes);
    }
};

/**
 * Configures canvas dimensions based on container size and character metrics.
 * Ensures the canvas dimensions are multiples of character width/height for precise grid alignment.
 *
 * @param {HTMLCanvasElement} canvas - The canvas element to resize.
 * @param {HTMLElement} container - The parent container element.
 * @param {number} charWidth - Width of a single character in pixels.
 * @param {number} charHeight - Height of a single character in pixels.
 * @returns {void} This function has no output.
 */
const setupCanvasDimensions = (
    canvas: HTMLCanvasElement,
    container: HTMLElement,
    charWidth: number,
    charHeight: number
): void => {
    // Initialize canvas dimensions to match container's visible area
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    // Calculate maximum number of character columns and rows that can fit
    const cols = Math.floor(canvas.width / charWidth);
    const rows = Math.floor(canvas.height / charHeight);

    // Adjust canvas dimensions to exact multiples of character metrics
    canvas.width = cols * charWidth;
    canvas.height = rows * charHeight;
};

/**
 * Selects a random character from the provided character set.
 *
 * @param {string} chars - String containing all available characters.
 * @returns {string} A randomly selected character from the input string.
 */
const getRandomChar = (chars: string): string => {
    return chars[Math.floor(Math.random() * chars.length)] as string;
};

/**
 * Selects a random color from the provided array of color values.
 *
 * @param {string[]} colors - Array of CSS color strings (hex, rgb, hsl, etc.).
 * @returns {string} A randomly selected color from the input array.
 */
const getRandomColor = (colors: string[]): string => {
    return colors[Math.floor(Math.random() * colors.length)] as string;
};

/**
 * Shuffles an array in-place using the Fisher-Yates algorithm variation.
 *
 * @template T - The type of elements in the array.
 * @param {T[]} array - The array to be shuffled.
 * @returns {T[]} The shuffled array (same reference, modified in-place).
 */
const shuffleArray = <T>(array: T[]): T[] => {
    return array.sort(() => Math.random() - 0.5);
};

/**
 * Clears the entire canvas with the specified background color.
 * Supports two clearing modes: from top-left or from bottom-right.
 *
 * @param {CanvasRenderingContext2D} ctx - The canvas 2D rendering context.
 * @param {string} bgColor - CSS color string for the background.
 * @param {HTMLCanvasElement} canvas - The canvas element being cleared.
 * @param {boolean} blendOver - Determines the clearing direction.
 * @returns {void} This function has no output.
 */
const clearCanvas = (ctx: CanvasRenderingContext2D, bgColor: string, canvas: HTMLCanvasElement, blendOver: boolean): void => {
    // Set the fill color to the background color
    ctx.fillStyle = bgColor;

    // Fill the entire canvas with the background color
    ctx.fillRect(blendOver ? canvas.width : 0, blendOver ? canvas.height : 0, canvas.width, canvas.height);
};

/**
 * Draws a special character with enhanced visual effects.
 * Special characters have brighter glow and are used for highlighted text.
 *
 * @param {CanvasRenderingContext2D} ctx - The canvas 2D rendering context.
 * @param {string} char - The character to draw.
 * @param {number} x - X-coordinate position (in pixels).
 * @param {number} y - Y-coordinate position (in pixels).
 * @param {string} color - CSS color string for the character.
 * @returns {void} This function has no output.
 */
const drawSpecialChar = (ctx: CanvasRenderingContext2D, char: string, x: number, y: number, color: string): void => {
    // Set the fill color for the character (solid color)
    ctx.fillStyle = color;

    // Draw the character once at the specified position
    ctx.fillText(char, x, y);

    // Apply glow/shadow effect to make character stand out
    ctx.shadowBlur = 8;
    ctx.shadowColor = color;

    // Draw the character again at the same position with glow effect
    // Overlapping creates a brighter, glowing appearance
    ctx.fillText(char, x, y);

    // Reset shadow blur to prevent affecting subsequent drawing operations
    ctx.shadowBlur = 0;
};

/**
 * Draws a normal glitch character with standard visual effects.
 * Normal characters form the background matrix effect.
 *
 * @param {CanvasRenderingContext2D} ctx - The canvas 2D rendering context.
 * @param {string} char - The character to draw.
 * @param {number} x - X-coordinate position (in pixels).
 * @param {number} y - Y-coordinate position (in pixels).
 * @param {string} color - CSS color string for the character.
 * @returns {void} This function has no output.
 */
const drawNormalChar = (ctx: CanvasRenderingContext2D, char: string, x: number, y: number, color: string): void => {
    // Set the fill color for the standard glitch character
    ctx.fillStyle = color;

    // Draw the character at the specified grid position (first pass)
    ctx.fillText(char, x, y);

    // Apply a subtle shadow/glow effect for depth
    ctx.shadowBlur = 5;
    ctx.shadowColor = color;

    // Draw the character again at the same position with glow effect
    ctx.fillText(char, x, y);

    // Reset shadow blur to zero to prevent carryover effects
    ctx.shadowBlur = 0;
};

/**
 * Recursively merges two objects, deeply combining nested properties.
 *
 * @param {T} target - The target object to merge into (base options).
 * @param {Partial<T>} source - The source object to merge from (overrides).
 * @returns {T} The target object after merging in the source properties.
 */
const deepMergeOptions = <T extends object>(target: T, source: Partial<T>): T => {
    // Helper function to check value type
    const isObject = (value: unknown): value is object => value !== null && typeof value === 'object';

    // Iterate over each key-value pair in the source object
    for (const [key, sourceValue] of Object.entries(source)) {
        const targetValue = target[key as keyof T];

        if (isObject(targetValue) && isObject(sourceValue)) {
            // Recursively merge objects
            target[key as keyof T] = deepMergeOptions(targetValue, sourceValue);
        } else if (sourceValue !== undefined) {
            // Assign the source value
            target[key as keyof T] = sourceValue as T[Extract<keyof T, string>];
        }
    }

    return target;
};

/**
 * Creates and manages a dynamic letter glitch animation effect on a canvas element.
 * This class handles the full lifecycle of the glitch effect including initialization,
 * animation, real-time updates, and cleanup. It provides a customizable matrix-style
 * animation with random character generation, special text displays, and visual effects.
 *
 * @param {Partial<GlitchOptions>} customOptions - User-defined options to override defaults.
 */
class LetterGlitch {
    private static readonly BASE_OPTIONS: GlitchOptions = {
        container: null,
        chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*-_+=/[]{};:<>,0123456789',
        colors: ['#FFFFFF', '#868686', '#373737'],
        fontSize: 16,
        charWidth: 10,
        charHeight: 18,
        updateSpeed: 50,
        blendOver: false,
        backgroundColor: '#101010',
        fullVignetteOpacity: 0.9,
        sideVignettesOpacity: 0.7,
        specialTexts: [],
        specialTextColor: '#f0b100'
    };

    private options: GlitchOptions;
    private container: HTMLElement | null = null;
    private canvas: HTMLCanvasElement | null = null;
    private ctx: CanvasRenderingContext2D | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private intervalId: number | null = null;

    // State variables
    private cols: number = 0;
    private rows: number = 0;
    private letters: GlitchLetter[] = [];
    private specialText: string | null = null;
    private specialTextEndTime: number = 0;
    private specialTextIndices: number[] = [];
    private currentSpecialTextIndex: number = 0;
    private lastTextChangeTime: number = Date.now();
    private appearingLetters: number[] = [];
    private disappearingLetters: number[] = [];

    constructor(customOptions: Partial<GlitchOptions>) {
        this.options = { ...LetterGlitch.BASE_OPTIONS, ...customOptions };
    }

    /**
     * Initialize the glitch effect.
     *
     * @returns {boolean} True if initialization was successful, false otherwise.
     */
    public init(): boolean {
        // Validate that a container selector was provided in options
        if (!this.options.container) {
            console.error('Container selector is required');
            return false;
        }

        // Find the container element in the DOM using the provided selector
        this.container = document.querySelector(this.options.container) as HTMLElement;

        // Verify the container element was found
        if (!this.container) {
            console.error(`Container not found: ${this.options.container}`);
            return false;
        }

        // Apply base styles to the container: background color and positioning
        setupContainer(this.container, this.options.backgroundColor);

        // Create and append the canvas element that will render the glitch effect
        this.canvas = createCanvas(this.container);

        // Get the 2D rendering context for drawing operations
        this.ctx = this.canvas.getContext('2d');

        // Verify canvas context was successfully obtained
        if (!this.ctx) {
            console.error('Failed to get canvas context');
            return false;
        }

        // Add visual overlay effects (vignettes) to enhance the glitch aesthetic
        addVignettes(this.container, this.options);

        // Initialize the character grid based on current canvas dimensions
        this.setupGrid();

        // Set up resize observer to handle container size changes
        this.resizeObserver = new ResizeObserver(() => this.setupGrid());
        this.resizeObserver.observe(this.container);

        // Start the animation loop that drives the glitch effect
        this.startAnimation();

        // Return true to indicate successful initialization
        return true;
    }

    /**
     * Clean up and stop the glitch effect.
     *
     * @returns {void} This function has no output.
     */
    public destroy(): void {
        // Stop the animation loop by clearing the interval
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        // Clean up the resize observer if it exists and container is available
        if (this.resizeObserver && this.container) {
            // Stop observing the specific container element
            this.resizeObserver.unobserve(this.container);

            // Disconnect observer from all observed elements
            this.resizeObserver.disconnect();

            // Clear reference for garbage collection
            this.resizeObserver = null;
        }
    }

    /**
     * Updates the options by merging new options into the existing settings.
     *
     * @param newOptions - New options values to merge with the current settings.
     * @returns {void} This function has no output.
     */
    public updateOptions(newOptions: Partial<GlitchOptions>): void {
        // Create a deep clone of the new options to prevent mutation of the original object
        const partialOptions = (
            structuredClone ? structuredClone(newOptions) : JSON.parse(JSON.stringify(newOptions))
        ) as Partial<GlitchOptions>;

        // Prevent changing the container selector after initialization
        if ('container' in partialOptions) {
            delete partialOptions.container;
        }

        // Merge the new options into existing options using deep merge
        this.options = deepMergeOptions(this.options, partialOptions);

        // Update container background color if changed
        if (partialOptions.backgroundColor && this.container) {
            setupContainer(this.container, this.options.backgroundColor);
        }

        // Update vignette overlays if opacity values were modified
        if (
            (partialOptions.fullVignetteOpacity !== undefined || partialOptions.sideVignettesOpacity !== undefined) &&
            this.container
        ) {
            // Remove existing vignette elements from the DOM
            const existingVignettes = this.container.querySelectorAll('#full-vignette, #side-vignettes');
            existingVignettes.forEach((vignette) => vignette.remove());

            // Recreate vignettes with updated opacity values
            addVignettes(this.container, this.options);
        }

        // Determine if grid regeneration is needed based on changed options
        const gridOptions = ['chars', 'colors', 'charWidth', 'charHeight'];
        const needsGridReset = Object.keys(partialOptions).some(
            (key) => gridOptions.includes(key) || key === 'fontSize' || key === 'specialTexts' || key === 'specialTextColor'
        );

        // Regenerate the character grid if relevant options changed
        if (needsGridReset) {
            this.setupGrid();
        }

        // Reset the special text rotation index if the specialTexts array was modified
        if (partialOptions.specialTexts) {
            this.currentSpecialTextIndex = 0;
        }

        // Clear any currently displayed special text if the array is now empty
        if (partialOptions.specialTexts?.length === 0) {
            this.specialText = null;
            this.specialTextIndices = [];
            this.appearingLetters = [];
            this.disappearingLetters = [];
        }
    }

    /**
     * Get current options.
     *
     * @returns {GlitchOptions} Current options.
     */
    public getOptions(): GlitchOptions {
        return { ...this.options };
    }

    /**
     * Manually trigger a special text.
     *
     * @param text - The text to display.
     */
    public triggerSpecialText(text?: string): void {
        // Check if a custom text string was provided
        if (text) {
            // Store the original special texts array for restoration
            const originalTexts = this.options.specialTexts;

            // Temporarily replace the special texts array with the single custom text
            this.options.specialTexts = [text];

            // Trigger the special text animation with the custom text
            this.showNextSpecialText();

            // Restore the original special texts array after triggering
            this.options.specialTexts = originalTexts;
        } else {
            // Uses the current rotation index to determine which text to display
            this.showNextSpecialText();
        }
    }

    /**
     * Sets up the character grid based on current canvas dimensions.
     * Calculates grid columns/rows and initializes letter data structures.
     * This method is called during initialization and when the container resizes.
     *
     * @returns {void} This function has no output.
     */
    private setupGrid(): void {
        // Safety check: ensure required components are initialized before proceeding
        if (!this.canvas || !this.container || !this.ctx) return;

        // Configure canvas dimensions based on container size and character metrics
        setupCanvasDimensions(this.canvas, this.container, this.options.charWidth, this.options.charHeight);

        // Calculate number of character columns that fit horizontally
        this.cols = Math.floor(this.canvas.width / this.options.charWidth);

        // Calculate number of character rows that fit vertically
        this.rows = Math.floor(this.canvas.height / this.options.charHeight);

        // Create the letter grid data structure
        this.letters = Array(this.cols * this.rows)
            .fill(null)
            .map(() => ({
                char: getRandomChar(this.options.chars),
                color: getRandomColor(this.options.colors),
                isSpecial: false
            }));

        // Trigger initial render to display the newly created grid
        this.draw();
    }

    /**
     * Displays the next special text from the specialTexts array with animation effects.
     * Special text appears in the center of the grid with sequential fade-in and fade-out effects.
     *
     * @returns {void} This function has no output.
     */
    private showNextSpecialText(): void {
        // Early return if no special texts are configured
        if (!this.options.specialTexts.length) return;

        // Get the next text from the array using circular indexing
        const text = this.options.specialTexts[this.currentSpecialTextIndex] as string;

        // Advance to next index with modulo to wrap around at end of array
        this.currentSpecialTextIndex = (this.currentSpecialTextIndex + 1) % this.options.specialTexts.length;

        // Calculate center position for the text in the grid
        const centerRow = Math.floor(this.rows / 2); // Middle row index
        const centerCol = Math.floor(this.cols / 2) - Math.floor(text.length / 2); // Centered column start

        // Set up special text state variables
        this.specialText = text;
        this.specialTextEndTime = Date.now() + 10000;
        this.specialTextIndices = [];
        this.appearingLetters = [];
        this.disappearingLetters = [];

        // Calculate which grid positions correspond to each character in the special text
        for (let i = 0; i < text.length; i++) {
            const col = centerCol + i;
            // Check if column is within grid bounds (0 to cols-1)
            if (col >= 0 && col < this.cols) {
                // Calculate linear index from row and column
                const index = centerRow * this.cols + col;
                // Verify index is within letters array bounds
                if (index >= 0 && index < this.letters.length) {
                    this.specialTextIndices.push(index);
                }
            }
        }

        // Set up appearing animation with staggered delay
        const appearDelay = Math.max(100, Math.floor(Math.random() * 150));

        // Shuffle indices for random appearing order, then schedule appearance
        shuffleArray([...this.specialTextIndices]).forEach((index, i) => {
            // Each character appears after increasing delay for cascading effect
            setTimeout(() => this.appearingLetters.push(index), i * appearDelay);
        });

        // Schedule disappearing animation to start after 5 seconds of display
        setTimeout(() => {
            const disappearDelay = Math.max(100, Math.floor(Math.random() * 150));

            // Shuffle indices for random disappearing order, then schedule disappearance
            shuffleArray([...this.specialTextIndices]).forEach((index, i) => {
                // Each character disappears after increasing delay for cascading effect
                setTimeout(() => this.disappearingLetters.push(index), i * disappearDelay);
            });
        }, 5000);
    }

    /**
     * Renders the current state of the glitch animation to the canvas.
     * Clears the canvas and draws all characters, handling both normal and special text.
     *
     * @returns {void} This function has no output.
     */
    private draw(): void {
        // Ensure rendering context and canvas are available
        if (!this.ctx || !this.canvas) return;

        // Clear the entire canvas with background color
        clearCanvas(this.ctx, this.options.backgroundColor, this.canvas, this.options.blendOver);

        // Configure font settings for all text rendering
        this.ctx.font = `bold ${this.options.fontSize}px monospace`;
        this.ctx.textBaseline = 'top';
        this.ctx.textAlign = 'left';

        // Iterate through all letters in the grid
        this.letters.forEach((letter, i) => {
            // Calculate pixel coordinates based on grid position
            const x = (i % this.cols) * this.options.charWidth;
            const y = Math.floor(i / this.cols) * this.options.charHeight;

            // Check if this grid position contains part of the current special text
            if (this.specialText && this.specialTextIndices.includes(i)) {
                // Determine which row this character is on
                const row = Math.floor(i / this.cols);
                const centerRow = Math.floor(this.rows / 2); // Middle row of the grid

                // Only render special text on the center row
                if (row === centerRow) {
                    // Calculate which column within the row this character occupies
                    const colInRow = i % this.cols;

                    // Find the starting column for centering the special text
                    const textStartCol = Math.floor(this.cols / 2) - Math.floor(this.specialText.length / 2);

                    // Calculate which character in the special text this position corresponds to
                    const charIndex = colInRow - textStartCol;

                    // Verify this position corresponds to a valid character in the special text
                    if (charIndex >= 0 && charIndex < this.specialText.length) {
                        // Check if this character is in the "appearing" phase but not yet "disappearing"
                        if (this.appearingLetters.includes(i) && !this.disappearingLetters.includes(i)) {
                            // Draw special character with enhanced visual effects
                            drawSpecialChar(
                                this.ctx!,
                                this.specialText[charIndex] as string,
                                x,
                                y,
                                this.options.specialTextColor
                            );
                            return;
                        }
                    }
                }
            }

            // Draw normal glitch character for all non-special positions
            drawNormalChar(this.ctx!, letter.char, x, y, letter.color);
        });
    }

    /**
     * Main animation loop that updates the glitch effect state.
     * Called at intervals determined by updateSpeed option.
     *
     * @returns {void} This function has no output.
     */
    private animationLoop(): void {
        // Trigger the next special text automatically
        if (!this.specialText && Date.now() - this.lastTextChangeTime > 3000) {
            this.showNextSpecialText(); // Display next special text from the array
            this.lastTextChangeTime = Date.now(); // Update timestamp to track next trigger time
        }

        // Check if current special text has expired (10 seconds total duration)
        // AND all characters have completed their disappearing animation
        if (
            this.specialText &&
            Date.now() > this.specialTextEndTime &&
            this.disappearingLetters.length === this.specialTextIndices.length
        ) {
            // Reset all special text state variables
            this.specialText = null;
            this.specialTextIndices = [];
            this.appearingLetters = [];
            this.disappearingLetters = [];
        }

        // Update random characters for the glitch effect
        this.letters = this.letters.map((letter, i) => {
            // Determine if this character is currently part of an active special text animation
            const isSpecialActive =
                this.specialText &&
                (this.appearingLetters.includes(i) ||
                    (this.specialTextIndices.includes(i) && !this.disappearingLetters.includes(i)));

            // Logic for determining what to do with this character:
            return isSpecialActive
                ? letter
                : Math.random() < 0.05 // 5% chance for glitch update
                ? {
                      // Create a new random character with random color
                      char: getRandomChar(this.options.chars),
                      color: getRandomColor(this.options.colors),
                      isSpecial: false
                  }
                : letter;
        });

        // Render the updated state to the canvas
        this.draw();
    }

    /**
     * Starts the animation loop with the configured update speed.
     * Sets up an interval that calls the animationLoop method.
     *
     * @returns {void} This function has no output.
     */
    private startAnimation(): void {
        // Set up the recurring animation loop using setInterval
        this.intervalId = window.setInterval(
            () => {
                // Call the main animation loop function on each interval tick
                this.animationLoop();
            },
            // Calculate interval duration with variability for organic glitch effect:
            Math.max(50, Math.floor(Math.random() * this.options.updateSpeed))
        );
    }
}

/**
 * Creates a glitch text animation effect on a specified container.
 *
 * @param customOptions - User-defined options to override defaults.
 * @returns LetterGlitch instance or null if initialization failed.
 */
const createGlitchEffect = (customOptions: Partial<GlitchOptions>): LetterGlitch | null => {
    const glitch = new LetterGlitch(customOptions);
    return glitch.init() ? glitch : null;
};

export default createGlitchEffect;
