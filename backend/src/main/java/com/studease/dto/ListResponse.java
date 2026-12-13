package com.studease.dto;

import java.util.List;

public record ListResponse<T>(List<T> items, String notice) {
}
