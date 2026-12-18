# Attention-Augmented Deep Learning Ensemble for Oral Squamous Cell Carcinoma Detection

A comparative study of magnification levels and preprocessing techniques for binary
classification of oral histopathology images (Normal vs. OSCC).

[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.x-EE4C2C?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Notebooks](https://img.shields.io/badge/Jupyter-notebooks-F37626?logo=jupyter&logoColor=white)](notebooks/)

### ▶️ [Explore the results live](https://ishmam0ahmed.github.io/oscc-attention-cnn-ensemble/)

Compare all 17 models on any metric, see what attention changed for each backbone, and drag across a slide to reveal the Grad-CAM heatmap.

---

## Overview

Oral Squamous Cell Carcinoma (OSCC) accounts for over 90% of all oral malignancies,
yet five-year survival stays below 50% because most cases are diagnosed late. Manual
histopathological review is slow, labour-intensive, and subject to inter-observer
variability — a real bottleneck in low-resource settings where trained pathologists
are scarce.

This project builds and benchmarks a deep learning framework for automated OSCC
detection from histopathology images, systematically comparing:

- **14 CNN configurations** — 7 baseline backbones + 7 attention-augmented variants
- **2 magnification levels** — 100× and 400×
- **2 preprocessing pipelines** — full (stain normalisation + CLAHE) vs. resize-only
- **3 attention mechanisms** — CBAM, ECA, and Self-Attention
- **Ensemble strategies** — soft-voting (Top-2, Top-5) and deep feature fusion
- **Explainability** — Grad-CAM heatmaps over the best-performing model

The best configuration (**Soft-Vote Top-5, 400×, Full Preprocessing**) reaches
**94.31% test accuracy**, **AUC-ROC 0.979**, and **100% sensitivity**.

---

## Headline Results

| Metric | Value |
|---|---|
| **Accuracy** | **94.31%** |
| Sensitivity (Recall) | 100.00% |
| Specificity | 75.86% |
| Precision (PPV) | 93.07% |
| NPV | 100.00% |
| F1-Score | 94.02% |
| AUC-ROC | 0.9791 |
| Cohen's κ | 0.8277 |
| MCC | 0.8403 |
| Brier Score | 0.0521 |
| ECE | 0.0521 |
| 95% Bootstrap CI | [91.8%, 96.7%] |
| McNemar / Wilcoxon *p* | < 0.001 |

Perfect sensitivity means **no OSCC case in the test set was missed** — the property
that matters most for a screening tool, where a false negative is far costlier than a
false positive.

---

## Method

```
Input Images (100× / 400×)
        │
        ▼
Preprocessing  ──────────────  [ABLATION] Full (Stain Norm + CLAHE) │ Resize-Only
        │
        ▼
Data Augmentation  ─────────── Rotation, Flip, Brightness (×3 offline copies)
        │
        ▼
Dataset Split  ─────────────── Train 80% / Val 10% / Test 10% (stratified)
        │
        ▼
14 CNN Architectures  ──────── 7 Baseline + 7 Attention (CBAM / ECA / Self-Attn)
        │
        ▼
Ensemble & Feature Fusion  ─── Soft-Vote Top-2, Top-5 + Feature-Fusion MLP
        │
        ▼
Prediction + Evaluation  ───── Acc, AUC, F1, Kappa, MCC, ECE
        │
        ▼
Grad-CAM Explainability  ───── Heatmap overlay on histopathology image
```

### Preprocessing pipelines

**Full Preprocessing (FP)**

1. Resize to 224 × 224
2. LAB-space stain normalisation (luminance channel min-max normalised to [0, 255])
3. CLAHE — clip limit 2.0, tile grid 8 × 8, applied to the L channel
4. Gaussian blur (3 × 3) to suppress high-frequency noise
5. Unsharp masking to enhance nuclear boundary definition
6. ImageNet normalisation — μ = [0.485, 0.456, 0.406], σ = [0.229, 0.224, 0.225]

**Resize-Only (RO)** — resize + ImageNet normalisation only. This is the ablation
baseline that isolates the contribution of the full pipeline.

### Attention mechanisms

| Module | Mechanism |
|---|---|
| **CBAM** | Channel attention (avg + max pool → shared MLP) then spatial attention (channel-wise pooling → 7×7 conv), applied sequentially |
| **ECA** | Efficient Channel Attention — cross-channel interaction via a single 1-D convolution over the avg-pooled channel descriptor, no dimensionality reduction |
| **Self-Attention** | Scaled dot-product attention over spatial positions, capturing long-range dependencies between distant tissue regions |

Each attention module is inserted immediately before the global average pooling layer
of its backbone.

### Training configuration

| Hyperparameter | Value |
|---|---|
| Optimiser | Adam |
| Learning rate | 1 × 10⁻⁴ |
| Weight decay | 1 × 10⁻⁴ |
| Batch size | 32 |
| Max epochs | 40 |
| Early stopping | Patience 5 (validation loss) |
| LR scheduler | ReduceLROnPlateau (factor 0.5, patience 3) |
| Loss | Cross-entropy |
| Dropout | p = 0.3 |
| Input size | 224 × 224 × 3 |
| Random seed | 42 (deterministic cuDNN) |

Experiments were run on a Kaggle GPU environment (NVIDIA P100 / T4, 16 GB VRAM).

---

## Full Results

### All 17 configurations — 400× magnification, Full Preprocessing

All accuracy, precision, recall, specificity, and F1 values are percentages.
AUC, κ, MCC and ECE are unitless. **Bold** = best in column.

| # | Model | Acc | Prec | Recall | Spec | F1 | AUC | κ | MCC | ECE |
|---|---|---|---|---|---|---|---|---|---|---|
| | **Baseline (no attention)** | | | | | | | | | |
| 1 | ResNet-50 | 92.68 | 91.26 | 100.00 | 68.97 | 92.18 | 0.951 | 0.773 | 0.789 | 0.065 |
| 2 | ResNet-101 | 84.55 | 87.13 | 93.62 | 55.17 | 83.77 | 0.900 | 0.532 | 0.548 | 0.113 |
| 3 | VGG-16 | 82.11 | 85.29 | 92.55 | 48.28 | 81.05 | 0.900 | 0.451 | 0.468 | 0.104 |
| 4 | DenseNet-121 | 87.80 | 88.35 | 96.81 | 58.62 | 86.96 | 0.939 | 0.621 | 0.634 | 0.086 |
| 5 | EfficientNet-B0 | 90.24 | 90.20 | 97.87 | 65.52 | 89.66 | 0.932 | 0.701 | 0.707 | 0.084 |
| 6 | MobileNetV2 | 91.06 | 91.92 | 96.81 | 72.41 | 90.75 | 0.966 | 0.736 | 0.742 | 0.063 |
| 7 | InceptionV3 | 86.99 | 87.50 | 96.81 | 55.17 | 85.97 | 0.900 | 0.590 | 0.599 | 0.102 |
| | **Attention-Augmented** | | | | | | | | | |
| 8 | ResNet-50 + CBAM | 93.50 | 92.16 | 100.00 | 72.41 | 93.11 | 0.950 | 0.801 | 0.807 | 0.056 |
| 9 | ResNet-101 + CBAM | 89.43 | **93.55** | 92.55 | 79.31 | 89.49 | 0.949 | 0.710 | 0.724 | 0.075 |
| 10 | VGG-16 + ECA + Spatial | 86.18 | 86.67 | 96.81 | 51.72 | 84.94 | 0.905 | 0.559 | 0.565 | 0.102 |
| 11 | DenseNet-121 + ECA | 91.87 | 91.18 | 98.94 | 68.97 | 91.39 | 0.969 | 0.751 | 0.762 | 0.067 |
| 12 | EfficientNet + CBAM | 88.62 | 87.74 | 98.94 | 55.17 | 87.47 | 0.938 | 0.631 | 0.643 | 0.082 |
| 13 | MobileNetV2 + Self-Attn | 91.87 | **93.75** | 95.74 | 79.31 | 91.77 | 0.970 | 0.769 | 0.777 | 0.061 |
| 14 | InceptionV3 + CBAM | 87.80 | 88.35 | 96.81 | 58.62 | 86.96 | 0.913 | 0.621 | 0.633 | 0.097 |
| | **Ensemble & Fusion** | | | | | | | | | |
| 15 | Soft-Vote Top-2 | 92.68 | 91.26 | **100.00** | 68.97 | 92.18 | **0.981** | 0.773 | 0.789 | 0.055 |
| 16 | **Soft-Vote Top-5** | **94.31** | 93.07 | **100.00** | **75.86** | **94.02** | 0.979 | **0.828** | **0.840** | **0.052** |
| 17 | Feature Fusion | 89.43 | 92.63 | 93.62 | 75.86 | 89.37 | 0.963 | 0.703 | 0.703 | 0.070 |

### Ablation — magnification × preprocessing

| Mag. | Preproc. | Best Single (Acc) | Best Ensemble (Acc) |
|---|---|---|---|
| 100× | RO | MobileNetV2 (91.87) | SoftVote-Top5 (91.87) |
| 100× | FP | ResNet-50 (91.87) | Feature Fusion (92.68) |
| 400× | RO | ResNet-101 (91.06) | SoftVote-Top2 (91.87) |
| 400× | FP | ResNet-50 + CBAM (93.50) | **SoftVote-Top5 (94.31)** |

| | FP gain (single) | FP gain (ensemble) |
|---|---|---|
| at 100× | 0.00% | +0.81% |
| at 400× | +2.44% | +2.44% |

Full preprocessing consistently outperforms resize-only at both magnifications, with
the largest gain at 400×.

### Attention module contribution — 400×, Full Preprocessing

| Backbone | Attn. Type | Base (%) | +Attn (%) | Δ (%) |
|---|---|---|---|---|
| ResNet-50 | CBAM | 92.68 | 93.50 | +0.82 |
| ResNet-101 | CBAM | 84.55 | 89.43 | +4.88 |
| VGG-16 | ECA + Spatial | 82.11 | 86.18 | +4.07 |
| DenseNet-121 | ECA | 87.80 | 91.87 | +4.07 |
| EfficientNet-B0 | CBAM | 90.24 | 88.62 | −1.62 |
| MobileNetV2 | Self-Attn | 91.06 | 91.87 | +0.81 |
| InceptionV3 | CBAM | 86.99 | 87.80 | +0.81 |
| | | | **Mean gain (6/7)** | **+2.41** |

Six of seven backbones improve. The lone exception is EfficientNet-B0, which already
incorporates built-in Squeeze-and-Excitation channel attention — adding CBAM
introduces redundancy rather than complementary information.

### 5-fold stratified cross-validation

| Setting | Architecture | Mean Acc | Mean F1 | Mean AUC | Std (Acc) |
|---|---|---|---|---|---|
| 400× Full | ResNet-50 + CBAM | 0.9036 | 0.9035 | 0.9549 | 0.0147 |
| 400× RO | ResNet-101 | 0.9265 | 0.9257 | 0.9738 | 0.0136 |
| 100× Full | ResNet-50 | 0.9183 | 0.9158 | 0.9596 | 0.0169 |
| 100× RO | MobileNetV2 | 0.9183 | 0.9188 | 0.9690 | 0.0163 |

Standard deviations between 1.36% and 1.90% confirm low variance across folds. The
AUC standard deviation of 0.0041 for MobileNetV2 (100× RO) shows highly stable
discriminative ability regardless of fold composition.

---

## Explainability

Grad-CAM heatmaps over the best model confirm that classification decisions are driven
by diagnostically meaningful structures rather than imaging artefacts or background.

![Grad-CAM samples](assets/gradcam_sample_1.jpg)
![Grad-CAM samples](assets/gradcam_sample_2.jpg)

On OSCC samples the model consistently activates over regions of **nuclear
pleomorphism**, **irregular epithelial stratification**, and **elevated
nuclear-to-cytoplasmic ratio** — features that align with established OSCC diagnostic
criteria. Normal tissue produces diffuse, low-intensity activation, confirming the
model has not learned spurious background cues.

### Confusion matrix and ROC

<p align="center">
  <img src="assets/confusion_matrix.png" width="45%" alt="Confusion matrix" />
  <img src="assets/roc_curve.png" width="45%" alt="ROC curve" />
</p>

---

## Repository Structure

```
oscc-attention-cnn-ensemble/
├── notebooks/
│   ├── 01_oscc_full_pipeline_100x.ipynb   # Full research pipeline (15 stages)
│   └── 02_oscc_baseline_fusion.ipynb      # Baseline + feature fusion variant
├── paper/
│   └── OSCC_Attention_Ensemble_Paper.pdf  # Full IEEE-format write-up
├── assets/                                # Figures extracted from notebook runs
│   ├── confusion_matrix.png
│   ├── roc_curve.png
│   └── gradcam_*.jpg
├── index.html                             # live results page (GitHub Pages)
├── site/                                  # results page code and data
├── requirements.txt
├── CITATION.cff
├── LICENSE
└── README.md
```

### What each notebook does

**`01_oscc_full_pipeline_100x.ipynb`** — the complete research pipeline, 15 stages:

| Cell | Stage |
|---|---|
| 1 | Configuration, seeding, deterministic cuDNN, dataset download |
| 2 | Dataset loading with integrity checks (skips corrupt / pre-augmented files) |
| 3 | Stratified 80-10-10 split |
| 4 | Preprocessing pipeline + PSNR / SSIM quality assessment |
| 5 | Dual-version data augmentation (2 augmented copies per training image) |
| 6 | CBAM — channel and spatial attention modules |
| 7 | Model factory with attention toggle |
| 8 | Training engine — early stopping, LR scheduling, metric tracking |
| 9 | Evaluation — specificity, NPV, PPV, Cohen's κ, bootstrap 95% CI |
| 10 | Hybrid feature fusion (ResNet-50 + DenseNet-121) and soft-voting ensemble |
| 11 | McNemar test + final model comparison |
| 12 | Grad-CAM visualisation |
| 13 | 5-fold stratified cross-validation |
| 14 | Channel sensitivity / permutation analysis |
| 15 | Final research summary report |

**`02_oscc_baseline_fusion.ipynb`** — a leaner variant focused on single-model
training and a deeper feature-fusion head (BatchNorm + 512 → 256 → 2 MLP), with
confusion matrix, ROC curve and grand comparison table.

---

## Getting Started

### Requirements

```bash
pip install -r requirements.txt
```

### Dataset

The notebooks pull the dataset automatically via `kagglehub`:

```python
import kagglehub
BASE_DIR = kagglehub.dataset_download("ashenafifasilkebede/dataset")
```

Expected structure — `{train,val,test}/{Normal,OSCC}/`, with magnification encoded in
the filename (`100x` / `400x`). Files prefixed `aug_` are pre-augmented copies and are
**deliberately excluded** to prevent data leakage; all augmentation is performed by our
own controlled pipeline.

Dataset split after removing pre-augmented images (original images only):

| Magnification | Class | Train | Val | Test |
|---|---|---|---|---|
| 100× | Normal | 232 | 29 | 29 |
| 100× | OSCC | 747 | 94 | 93 |
| 400× | Normal | 232 | 29 | 29 |
| 400× | OSCC | 747 | 94 | 93 |
| **Total per magnification** | | **979** | **123** | **122** |

Total dataset size: 1,224 images per magnification level.

### Running

Open either notebook in Jupyter, Kaggle, or Google Colab and run all cells top to
bottom. A GPU is strongly recommended — full training on CPU is impractical.

To reproduce a specific experimental setting, change the toggles in **Cell 1** /
**Cell 7**:

```python
MAGNIFICATION   = "100x"   # or "400x"
PREPROCESS_MODE = "full"   # or "basic"  — the ablation baseline
USE_ATTENTION   = True     # or False    — the attention ablation
```

The four settings (2 magnifications × 2 preprocessing modes) reproduce the ablation
grid reported above.

---

## Key Findings

1. **Attention helps, almost universally.** Six of seven backbones improve with an
   attention module inserted, with gains from +0.81% to +4.88% and a mean of +2.41%.
   Spatial and channel attention effectively suppress non-discriminative background
   regions in histopathology images, where tissue texture and cellular arrangement
   are what actually carry the signal.

2. **Ensembling beats every individual model.** Soft-voting over the Top-5 models
   reaches 94.31%, a 0.81% margin over the best single model (ResNet-50 + CBAM at
   93.50%) — a meaningful gain given how high the baseline already is.

3. **Preprocessing matters more at high magnification.** Stain normalisation + CLAHE
   gives +2.44% at 400× versus +0.81% at 100×. At lower magnification, structural
   features appear to dominate over fine-grained colour differences.

4. **400× yields higher peak accuracy** (94.31% vs. 92.68%), likely because
   fine-grained nuclear and cytoplasmic features are more visible. But the 1.63% gap
   is modest, and 100× is more practical clinically — faster scanning, larger field of
   view — so the framework generalises well across scales.

5. **The model looks where a pathologist would.** Grad-CAM confirms activation over
   nuclear pleomorphism and irregular epithelial stratification, not background or
   staining artefacts.

---

## Limitations

- **Single-source dataset.** All images come from one publicly available source, which
  may limit generalisability to slides prepared under different staining protocols or
  captured on different scanner hardware.
- **Patch-level, not whole-slide.** Models were trained on pre-extracted image patches
  rather than whole-slide images (WSI), so a clinical WSI pipeline would need
  additional tile-level aggregation logic.
- **Small test set.** 122 test images is modest; the specificity figure in particular
  rests on 29 Normal cases. Larger multi-centre validation would strengthen the
  clinical evidence considerably.

## Future Work

- Multi-class grading of OSCC severity rather than binary classification
- Vision Transformers (ViT) and hybrid CNN-Transformer architectures
- Validation on multi-centre, multi-scanner WSI datasets
- A deployable Flask / FastAPI web application for real-time clinical decision support

---

## Authors

**Hasnat Abdullah** — Department of Computer Science and Engineering, East West University, Dhaka, Bangladesh
**Ishmam Ahmed** — Department of Computer Science and Engineering, East West University, Dhaka, Bangladesh

Course project — CSE366 (Artificial Intelligence).

## Citation

```bibtex
@misc{abdullah2026oscc,
  title  = {Attention-Augmented Deep Learning Ensemble for Oral Squamous Cell
            Carcinoma Detection: A Comparative Study of Magnification Levels
            and Preprocessing Techniques},
  author = {Abdullah, Hasnat and Ahmed, Ishmam},
  year   = {2026},
  note   = {CSE366 Course Project, East West University, Dhaka, Bangladesh}
}
```

## References

Key references from the paper:

1. H. Sung et al., "Global cancer statistics 2020: GLOBOCAN estimates," *CA: A Cancer Journal for Clinicians*, vol. 71, no. 3, pp. 209–249, 2021.
2. A. Warnakulasuriya, "Global epidemiology of oral and oropharyngeal cancer," *Oral Oncology*, vol. 45, no. 4–5, pp. 309–316, 2009.
3. G. Litjens et al., "A survey on deep learning in medical image analysis," *Medical Image Analysis*, vol. 42, pp. 60–88, 2017.
4. M. Aubreville et al., "Automatic classification of cancerous tissue in laserendomicroscopy images of the oral cavity using deep learning," *Scientific Reports*, vol. 7, no. 1, 2017.
5. N. Das et al., "Automated classification of cells into multiple classes in epithelial tissue of oral squamous cell carcinoma using transfer learning and CNN," *Neural Networks*, vol. 139, pp. 1–10, 2021.
6. J. Fu et al., "Attention-augmented ResNet for skin lesion classification," in *Proc. MICCAI*, 2020.
7. M. Tan and Q. Le, "EfficientNet: Rethinking model scaling for CNNs," in *Proc. ICML*, 2019.

The complete 16-entry reference list is in [the paper](paper/OSCC_Attention_Ensemble_Paper.pdf).

## Acknowledgements

Thanks to the Kaggle community for providing the oral cancer histopathology dataset,
and to the open-source deep learning community for maintaining PyTorch and related
libraries.

## Disclaimer

This is a research and coursework artefact. It is **not a medical device**, has not been
validated for clinical use, and must not be used to diagnose, treat, or make any medical
decision about a patient.

## License

Released under the [MIT License](LICENSE). The dataset is subject to its own
licensing terms on Kaggle.
