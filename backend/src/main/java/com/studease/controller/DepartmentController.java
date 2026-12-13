package com.studease.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studease.dto.DepartmentDto;
import com.studease.dto.ListResponse;
import com.studease.service.DepartmentService;

@RestController
@RequestMapping("/api/v1/departments")
public class DepartmentController {

    private static final String NOTICE = "Serving details are demonstration data until the university verifies them.";

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @GetMapping
    public ListResponse<DepartmentDto> list() {
        List<DepartmentDto> departments = departmentService.listActive();
        return new ListResponse<>(departments, NOTICE);
    }

    @GetMapping("/{id}")
    public DepartmentDto get(@PathVariable Long id) {
        return departmentService.getById(id);
    }
}
