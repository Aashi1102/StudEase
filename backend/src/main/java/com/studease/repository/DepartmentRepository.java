package com.studease.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.studease.entity.Department;

public interface DepartmentRepository extends JpaRepository<Department, Long> {

    List<Department> findByActiveTrueOrderByDisplayOrderAsc();

    Optional<Department> findByCodeAndActiveTrue(String code);

    Optional<Department> findByIdAndActiveTrue(Long id);
}
