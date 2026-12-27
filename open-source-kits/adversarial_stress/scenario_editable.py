#!/usr/bin/env python3
"""可编辑空间模拟场景（EDITABLE：这是过夜找茬 Agent 唯一允许修改的文件）。

每轮实验：
1. 修改 SCENARIO_NAME、HYPOTHESIS、PARAMETERS 与 generate_scenario(seed)；
2. 运行 `python3 evaluate_runner.py --record`；
3. 观察 realistic 是否通过、主方法误差是否暴涨，以及简单基线是否反超主方法。
"""

from __future__ import annotations

from typing import Any

import numpy as np

SCENARIO_NAME = "baseline_smooth_confounder"
HYPOTHESIS = "基准对照场景：平滑空间混杂 + 轻微观测噪声，局部空间差分理应明显优于全局 OLS。"
PARAMETERS: dict[str, Any] = {
    "grid_size": 16,
    "true_beta": 1.0,
    "confounder_strength": 1.5,
    "x_spatial_corr": 0.4,
    "x_meas_err_sd": 0.05,
    "y_noise_sd": 0.3,
}


def _smooth_field(grid_n: int, rng: np.random.Generator, passes: int = 3) -> np.ndarray:
    """用简单 2D 邻域均值滤波构造平滑空间场（零额外依赖）。"""
    field = rng.normal(0.0, 1.0, size=(grid_n, grid_n))
    for _ in range(passes):
        padded = np.pad(field, 1, mode="edge")
        field = (
            padded[:-2, 1:-1]
            + padded[2:, 1:-1]
            + padded[1:-1, :-2]
            + padded[1:-1, 2:]
            + padded[1:-1, 1:-1]
        ) / 5.0
    std = float(np.std(field))
    return (field - float(np.mean(field))) / (std if std > 1e-12 else 1.0)


def generate_scenario(seed: int) -> dict[str, Any]:
    rng = np.random.default_rng(seed)
    g = int(PARAMETERS["grid_size"])
    xs, ys = np.meshgrid(np.arange(g, dtype=float), np.arange(g, dtype=float))
    coords = np.column_stack([xs.ravel(), ys.ravel()])

    # 平滑空间混杂项 U（同时影响 X 和 Y）
    u = _smooth_field(g, rng, passes=6).ravel()
    x_local = rng.normal(0.0, 1.0, size=g * g)
    x_smooth = _smooth_field(g, rng, passes=4).ravel()

    alpha = float(PARAMETERS["x_spatial_corr"])
    x_true = np.sqrt(1.0 - alpha**2) * x_local + alpha * (0.7 * u + 0.3 * x_smooth)
    x_true = (x_true - np.mean(x_true)) / np.std(x_true)

    meas_sd = float(PARAMETERS["x_meas_err_sd"])
    x_obs = x_true + rng.normal(0.0, meas_sd, size=g * g)

    beta = float(PARAMETERS["true_beta"])
    y_obs = (
        beta * x_true
        + float(PARAMETERS["confounder_strength"]) * u
        + rng.normal(0.0, float(PARAMETERS["y_noise_sd"]), size=g * g)
    )

    return {
        "x_obs": x_obs,
        "y_obs": y_obs,
        "coords": coords,
        "true_target": beta,
        "meta": {
            "x_meas_err_sd_ratio": meas_sd / float(np.std(x_true)),
        },
    }
