---
title: Classification of Histological Images Based on the Stationary Wavelet Transform
venue: IOP Publishing Ltd.
date: '2015-01-21'
---

Non-Hodgkin lymphomas come in many distinct types, and the existence of different classification systems makes correct diagnosis difficult. Many of these systems classify lymphomas only by their appearance under the microscope. In 2008 the World Health Organization (WHO) introduced the most recent system, which also considers chromosomal features of the cells and the presence of certain proteins on their surface; this work adopts that system.

We present an automatic method to classify histological images of three types of non-Hodgkin lymphoma using the Stationary Wavelet Transform (SWT). The method has three steps:

1. extract sub-bands of the histological image via SWT;
2. apply Analysis of Variance (ANOVA) to remove noise and select the most relevant information;
3. classify with the Support Vector Machine (SVM) algorithm.

We evaluated Linear, RBF and Polynomial kernels on 210 lymphoma images from the National Institute on Aging. The combination of detail sub-band + ANOVA + SVM with Linear and RBF kernels gave the best results.
