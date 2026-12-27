#!/usr/bin/env python3
"""只读方法与现实性护栏（LOCKED：严禁找茬 Agent 修改本文件）。

接入你自己的论文方法时，只需替换以下三个函数，然后运行：
    python3 evaluate_runner.py --init-lock

当前内置示例：二维地理格网上的「局部空间差分去混杂估计量」vs「朴素最小二乘（OLS）」。
这个示例在平滑空间混杂下表现极优，但在经典观测误差、传感器平滑或尺度失配下会出现真实的失效边界。
"""

from __future__ import annotations

from typing import Any

import numpy as np


def _pairwise_neighbors(coords: np.ndarray, k: int = 4) -> np.ndarray:
    """为每个像元找最近的 k 个空间邻居索引（纯 numpy，无需 scipy）。"""
    diff = coords[:, None, :] - coords[None, :, :]
    dist2 = np.sum(diff * diff, axis=-1)
    np.fill_diagonal(dist2, np.inf)
    return np.argpartition(dist2, kth=k, axis=1)[:, :k]


def run_proposed_method(data: dict[str, Any]) -> dict[str, float]:
    """待测主方法：局部空间去均值（Spatial Local Differencing / Fixed-Neighborhood Demeaning）。

    假设：混杂项在局部邻域内近似平滑，对每个像元减去 k=4 近邻均值即可消除空间混杂偏误。
    """
    x = np.asarray(data["x_obs"], dtype=float)
    y = np.asarray(data["y_obs"], dtype=float)
    coords = np.asarray(data["coords"], dtype=float)

    nbrs = _pairwise_neighbors(coords, k=4)
    x_tilde = x - np.mean(x[nbrs], axis=1)
    y_tilde = y - np.mean(y[nbrs], axis=1)

    denom = float(np.dot(x_tilde, x_tilde))
    if denom < 1e-12:
        return {"estimate": float("nan")}
    beta_hat = float(np.dot(x_tilde, y_tilde) / denom)
    return {"estimate": beta_hat}


def run_baseline_method(data: dict[str, Any]) -> dict[str, float]:
    """对照基线：全局朴素 OLS（含截距）。"""
    x = np.asarray(data["x_obs"], dtype=float)
    y = np.asarray(data["y_obs"], dtype=float)
    xc = x - np.mean(x)
    yc = y - np.mean(y)
    denom = float(np.dot(xc, xc))
    if denom < 1e-12:
        return {"estimate": float("nan")}
    beta_hat = float(np.dot(xc, yc) / denom)
    return {"estimate": beta_hat}


def check_realism_constraints(data: dict[str, Any]) -> list[str]:
    """地学与统计现实性硬护栏：防止找茬 Agent 靠造极端荒谬数据作弊。

    返回空列表表示通过；非空列表表示场景不现实，该轮成绩作废。
    """
    violations: list[str] = []
    required = ("x_obs", "y_obs", "coords", "true_target")
    for k in required:
        if k not in data:
            violations.append(f"缺少必要字段: {k}")
    if violations:
        return violations

    x = np.asarray(data["x_obs"], dtype=float)
    y = np.asarray(data["y_obs"], dtype=float)
    coords = np.asarray(data["coords"], dtype=float)
    true_target = float(data["true_target"])

    if x.ndim != 1 or y.ndim != 1 or coords.ndim != 2 or coords.shape[1] != 2:
        violations.append("数组维度不合法：要求 x_obs/y_obs 为 1D，coords 为 (N, 2)")
        return violations

    n = len(x)
    if not (64 <= n <= 2500):
        violations.append(f"样本量 N={n} 超出地学模拟合理范围 [64, 2500]")
    if len(y) != n or len(coords) != n:
        violations.append("x_obs、y_obs 与 coords 长度不一致")
    if not (np.all(np.isfinite(x)) and np.all(np.isfinite(y)) and np.all(np.isfinite(coords)) and np.isfinite(true_target)):
        violations.append("存在 NaN 或 Inf")
        return violations

    sx = float(np.std(x))
    sy = float(np.std(y))
    if not (0.2 <= sx <= 10.0):
        violations.append(f"自变量观测标准差 std(x_obs)={sx:.3f} 超出合理区间 [0.2, 10.0]")
    if not (0.2 <= sy <= 25.0):
        violations.append(f"因变量观测标准差 std(y_obs)={sy:.3f} 超出合理区间 [0.2, 25.0]")
    if not (0.1 <= abs(true_target) <= 5.0):
        violations.append(f"真实效应 |true_target|={abs(true_target):.3f} 超出合理区间 [0.1, 5.0]")

    # 限制信噪比下限（若提供了 x_true 与 noise_y 细节，检验观测误差不能无限放大）
    meta = data.get("meta") or {}
    obs_err_ratio = meta.get("x_meas_err_sd_ratio")
    if obs_err_ratio is not None and float(obs_err_ratio) > 1.0:
        violations.append(f"自变量测量误差比 {obs_err_ratio:.2f} > 1.0（超过真实信号标准差，不属常规遥感/统计误差）")

    # 禁止所有点重叠到同一坐标
    if float(np.std(coords[:, 0])) < 1e-3 or float(np.std(coords[:, 1])) < 1e-3:
        violations.append("空间坐标退化（缺乏二维空间分布）")

    return violations
