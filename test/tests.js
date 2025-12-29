const tests = [
    {
        label: 'default',
        options: {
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
        }
    },
    {
        label: 'density',
        options: {
            chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*-_+=/[]{};:<>,0123456789',
            colors: ['#FFFFFF', '#868686', '#373737'],
            fontSize: 12,
            charWidth: 8,
            charHeight: 14,
            updateSpeed: 50,
            blendOver: false,
            backgroundColor: '#101010',
            fullVignetteOpacity: 0.9,
            sideVignettesOpacity: 0.7,
            specialTexts: [],
            specialTextColor: '#00ff00'
        }
    },
    {
        label: 'blend',
        options: {
            chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*-_+=/[]{};:<>,0123456789',
            colors: ['#FFFFFF', '#868686', '#373737'],
            fontSize: 16,
            charWidth: 10,
            charHeight: 18,
            updateSpeed: 10,
            blendOver: true,
            backgroundColor: '#101010',
            fullVignetteOpacity: 0.9,
            sideVignettesOpacity: 0.7,
            specialTexts: [],
            specialTextColor: '#ff0000'
        }
    },
    {
        label: 'binary',
        options: {
            chars: '01',
            colors: ['#00ff00', '#008800'],
            fontSize: 20,
            charWidth: 12,
            charHeight: 22,
            updateSpeed: 30,
            blendOver: false,
            backgroundColor: '#000000',
            fullVignetteOpacity: 0.5,
            sideVignettesOpacity: 0.3,
            specialTexts: [],
            specialTextColor: '#00ffff'
        }
    },
    {
        label: 'colors',
        options: {
            chars: '!@#$%^&*()_+-=[]{}|;:,.<>?/~`',
            colors: ['#ff00ff', '#00ffff', '#ffff00'],
            fontSize: 14,
            charWidth: 9,
            charHeight: 16,
            updateSpeed: 20,
            blendOver: false,
            backgroundColor: '#303030',
            fullVignetteOpacity: 0.6,
            sideVignettesOpacity: 0.4,
            specialTexts: [],
            specialTextColor: '#ffffff'
        }
    }
];

(() => {
    window.runTests = (letterGlitch) => {
        const glitchInstance = letterGlitch({
            container: '#container'
        });

        const labelElement = document.querySelector('#container p');
        labelElement.textContent = tests[0].label;
        glitchInstance.updateOptions(tests[0].options);
        console.log('Applied options', tests[0].options);

        setInterval(() => {
            if (!labelElement || !glitchInstance) return;

            const currentLabel = labelElement.textContent;
            const currentIndex = tests.findIndex(({ label }) => label === currentLabel);
            const nextIndex = (currentIndex + 1) % tests.length;
            const { label, options } = tests[nextIndex];

            labelElement.textContent = label;
            glitchInstance.updateOptions(options);

            console.log('Applied options', options);
        }, 2000);
    };
})();
