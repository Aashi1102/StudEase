package com.studease.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.studease.dto.DepartmentDto;
import com.studease.entity.Department;
import com.studease.exception.ApiException;
import com.studease.repository.DepartmentRepository;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public List<Department> activeCatalogue() {
        return departmentRepository.findByActiveTrueOrderByDisplayOrderAsc();
    }

    @Transactional(readOnly = true)
    public List<DepartmentDto> listActive() {
        return activeCatalogue().stream().map(DepartmentDto::from).toList();
    }

    @Transactional(readOnly = true)
    public DepartmentDto getById(Long id) {
        Department department = departmentRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "That department is not in the catalogue."));
        return DepartmentDto.from(department);
    }

    @Transactional(readOnly = true)
    public Department requireById(Long id) {
        return departmentRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "That department is not in the catalogue."));
    }

    @Transactional(readOnly = true)
    public Department requireByCode(String code) {
        return departmentRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "The urgent support department is not configured."));
    }
}
