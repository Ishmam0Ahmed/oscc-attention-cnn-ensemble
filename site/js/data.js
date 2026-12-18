// Results from the paper and README: 400x magnification, full preprocessing.
// acc, prec, rec, spec, f1 in %; auc, kappa, mcc, ece unitless.
export const MODELS = [
  { name: "ResNet-50", group: "baseline", acc: 92.68, prec: 91.26, rec: 100.0, spec: 68.97, f1: 92.18, auc: 0.951, kappa: 0.773, mcc: 0.789, ece: 0.065 },
  { name: "ResNet-101", group: "baseline", acc: 84.55, prec: 87.13, rec: 93.62, spec: 55.17, f1: 83.77, auc: 0.900, kappa: 0.532, mcc: 0.548, ece: 0.113 },
  { name: "VGG-16", group: "baseline", acc: 82.11, prec: 85.29, rec: 92.55, spec: 48.28, f1: 81.05, auc: 0.900, kappa: 0.451, mcc: 0.468, ece: 0.104 },
  { name: "DenseNet-121", group: "baseline", acc: 87.80, prec: 88.35, rec: 96.81, spec: 58.62, f1: 86.96, auc: 0.939, kappa: 0.621, mcc: 0.634, ece: 0.086 },
  { name: "EfficientNet-B0", group: "baseline", acc: 90.24, prec: 90.20, rec: 97.87, spec: 65.52, f1: 89.66, auc: 0.932, kappa: 0.701, mcc: 0.707, ece: 0.084 },
  { name: "MobileNetV2", group: "baseline", acc: 91.06, prec: 91.92, rec: 96.81, spec: 72.41, f1: 90.75, auc: 0.966, kappa: 0.736, mcc: 0.742, ece: 0.063 },
  { name: "InceptionV3", group: "baseline", acc: 86.99, prec: 87.50, rec: 96.81, spec: 55.17, f1: 85.97, auc: 0.900, kappa: 0.590, mcc: 0.599, ece: 0.102 },
  { name: "ResNet-50 + CBAM", group: "attention", acc: 93.50, prec: 92.16, rec: 100.0, spec: 72.41, f1: 93.11, auc: 0.950, kappa: 0.801, mcc: 0.807, ece: 0.056 },
  { name: "ResNet-101 + CBAM", group: "attention", acc: 89.43, prec: 93.55, rec: 92.55, spec: 79.31, f1: 89.49, auc: 0.949, kappa: 0.710, mcc: 0.724, ece: 0.075 },
  { name: "VGG-16 + ECA + Spatial", group: "attention", acc: 86.18, prec: 86.67, rec: 96.81, spec: 51.72, f1: 84.94, auc: 0.905, kappa: 0.559, mcc: 0.565, ece: 0.102 },
  { name: "DenseNet-121 + ECA", group: "attention", acc: 91.87, prec: 91.18, rec: 98.94, spec: 68.97, f1: 91.39, auc: 0.969, kappa: 0.751, mcc: 0.762, ece: 0.067 },
  { name: "EfficientNet + CBAM", group: "attention", acc: 88.62, prec: 87.74, rec: 98.94, spec: 55.17, f1: 87.47, auc: 0.938, kappa: 0.631, mcc: 0.643, ece: 0.082 },
  { name: "MobileNetV2 + Self-Attn", group: "attention", acc: 91.87, prec: 93.75, rec: 95.74, spec: 79.31, f1: 91.77, auc: 0.970, kappa: 0.769, mcc: 0.777, ece: 0.061 },
  { name: "InceptionV3 + CBAM", group: "attention", acc: 87.80, prec: 88.35, rec: 96.81, spec: 58.62, f1: 86.96, auc: 0.913, kappa: 0.621, mcc: 0.633, ece: 0.097 },
  { name: "Soft-Vote Top-2", group: "ensemble", acc: 92.68, prec: 91.26, rec: 100.0, spec: 68.97, f1: 92.18, auc: 0.981, kappa: 0.773, mcc: 0.789, ece: 0.055 },
  { name: "Soft-Vote Top-5", group: "ensemble", acc: 94.31, prec: 93.07, rec: 100.0, spec: 75.86, f1: 94.02, auc: 0.979, kappa: 0.828, mcc: 0.840, ece: 0.052 },
  { name: "Feature Fusion", group: "ensemble", acc: 89.43, prec: 92.63, rec: 93.62, spec: 75.86, f1: 89.37, auc: 0.963, kappa: 0.703, mcc: 0.703, ece: 0.070 },
];

export const METRICS = {
  acc:  { label: "Accuracy", unit: "%", lowerBetter: false, note: "Share of all test images classified correctly." },
  rec:  { label: "Sensitivity", unit: "%", lowerBetter: false, note: "Share of cancer images caught. 100% means no OSCC case was missed." },
  spec: { label: "Specificity", unit: "%", lowerBetter: false, note: "Share of normal tissue correctly cleared. Rests on 29 normal test images." },
  auc:  { label: "AUC-ROC", unit: "", lowerBetter: false, note: "How well the model ranks cancer above normal across every threshold." },
  f1:   { label: "F1", unit: "%", lowerBetter: false, note: "Balance of precision and sensitivity." },
  mcc:  { label: "MCC", unit: "", lowerBetter: false, note: "Matthews correlation, robust to the 3:1 class imbalance." },
  ece:  { label: "Calibration error", unit: "", lowerBetter: true, note: "Expected calibration error: how far confidence is from actual accuracy. Lower is better." },
};

export const ATTENTION = [
  { backbone: "ResNet-50", type: "CBAM", base: 92.68, attn: 93.50 },
  { backbone: "ResNet-101", type: "CBAM", base: 84.55, attn: 89.43 },
  { backbone: "VGG-16", type: "ECA + Spatial", base: 82.11, attn: 86.18 },
  { backbone: "DenseNet-121", type: "ECA", base: 87.80, attn: 91.87 },
  { backbone: "EfficientNet-B0", type: "CBAM", base: 90.24, attn: 88.62 },
  { backbone: "MobileNetV2", type: "Self-Attention", base: 91.06, attn: 91.87 },
  { backbone: "InceptionV3", type: "CBAM", base: 86.99, attn: 87.80 },
];

export const GROUPS = {
  baseline: { label: "Baseline CNN", color: "#b4b0c2" },
  attention: { label: "With attention", color: "#6447b0" },
  ensemble: { label: "Ensemble", color: "#c4527f" },
};
