---
title: Classification of Histological Images Based on the Stationary Wavelet Transform
venue: IOP Publishing Ltd.
date: '2015-01-21'
---

Os linfomas não Hodgkin têm muitos tipos distintos, e a existência de sistemas de classificação diferentes dificulta o diagnóstico correto. Muitos desses sistemas classificam os linfomas apenas pela aparência ao microscópio. Em 2008, a Organização Mundial da Saúde (OMS) apresentou o sistema mais recente, que também considera características cromossômicas das células e a presença de certas proteínas na sua superfície; este trabalho adota esse sistema.

Apresentamos um método automático para classificar imagens histológicas de três tipos de linfoma não Hodgkin usando a Transformada Wavelet Estacionária (SWT). O método tem três etapas:

1. extrair sub-bandas da imagem histológica pela SWT;
2. aplicar Análise de Variância (ANOVA) para remover ruído e selecionar a informação mais relevante;
3. classificar com o algoritmo Support Vector Machine (SVM).

Avaliamos os kernels Linear, RBF e Polinomial em 210 imagens de linfoma do National Institute on Aging. A combinação de sub-banda de detalhe + ANOVA + SVM com kernels Linear e RBF deu os melhores resultados.
