// Stylelint configuration — readable, hand-maintained CSS.
export default {
  extends: ['stylelint-config-standard'],
  rules: {
    // Class names: kebab-case, with BEM-style "--modifier" allowed.
    'selector-class-pattern': '^(?:[a-z][a-z0-9]*)(?:-[a-z0-9]+)*(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$',
    'selector-id-pattern': null,
    'keyframes-name-pattern': null,
    // Author style: decimal alpha values, legacy rgb()/rgba(), camelCase keyframes.
    'alpha-value-notation': 'number',
    'color-function-notation': 'legacy',
    // Vendor-prefixed properties that are still needed for Safari.
    'property-no-vendor-prefix': [true, { ignoreProperties: ['-webkit-backdrop-filter', '-webkit-font-smoothing'] }],
    'at-rule-no-vendor-prefix': null,
    'no-descending-specificity': null,
    'shorthand-property-no-redundant-values': null,
    'declaration-property-value-no-unknown': null,
  },
};
