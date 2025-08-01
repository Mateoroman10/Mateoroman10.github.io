// La lista de materias aprobadas y sus notas
let approvedSubjects = new Map(JSON.parse(localStorage.getItem('approvedSubjects')) || []);
let activeSubjectId = null; // Para guardar la ID de la materia actual

// Función para verificar si una materia está disponible
function isAvailable(subjectDiv) {
    const prereqsString = subjectDiv.dataset.prereqs;
    if (!prereqsString) {
        return true; // No tiene correlativas, está disponible
    }
    const prereqs = prereqsString.split(',');
    
    // Verifica si todas las correlativas están en la lista de aprobadas con nota >= 4
    return prereqs.every(prereq => {
        const grade = approvedSubjects.get(prereq.trim());
        return grade && grade >= 4;
    });
}

// Función para actualizar el estado visual y los contadores de todas las materias
function updateUI() {
    const allSubjects = document.querySelectorAll('.subject');
    const totalSubjects = allSubjects.length;
    let availableCount = 0;
    let approvedCount = 0;

    allSubjects.forEach(subjectDiv => {
        const subjectCode = subjectDiv.dataset.code;
        const gradeSpan = subjectDiv.querySelector('.subject-grade');
        
        subjectDiv.classList.remove('approved', 'available', 'blocked', 'failed');
        gradeSpan.textContent = '';
        
        if (approvedSubjects.has(subjectCode)) {
            const grade = approvedSubjects.get(subjectCode);
            gradeSpan.textContent = grade;
            if (grade >= 4) {
                subjectDiv.classList.add('approved');
                approvedCount++;
            } else {
                subjectDiv.classList.add('failed');
            }
            subjectDiv.style.cursor = 'pointer'; // Se puede volver a hacer clic para cambiar la nota
        } else if (isAvailable(subjectDiv)) {
            subjectDiv.classList.add('available');
            subjectDiv.style.cursor = 'pointer';
            availableCount++;
        } else {
            subjectDiv.classList.add('blocked');
            subjectDiv.style.cursor = 'not-allowed';
        }
    });

    // Actualiza los contadores en la interfaz
    document.getElementById('completed-count').textContent = approvedCount;
    document.getElementById('available-count').textContent = availableCount;
    document.getElementById('total-count').textContent = totalSubjects;
    
    // Actualiza la barra de progreso
    const progress = (approvedCount / totalSubjects) * 100;
    document.querySelector('.progress-bar-fill').style.width = `${progress}%`;
    document.querySelector('.progress-text').textContent = `${Math.round(progress)}% completado`;
}

// Función para mostrar el modal
function showModal(subjectCode, subjectName) {
    activeSubjectId = subjectCode;
    document.getElementById('modalSubjectName').textContent = subjectName;
    document.getElementById('modalGradeInput').value = approvedSubjects.get(subjectCode) || '';
    document.getElementById('gradeModal').classList.add('show');
    document.getElementById('modalGradeInput').focus({ preventScroll: true });
}

// Función para esconder el modal
function hideModal() {
    document.getElementById('gradeModal').classList.remove('show');
    activeSubjectId = null;
}

// Evento de clic en las materias
document.addEventListener('DOMContentLoaded', () => {
    // Botón de reinicio
    document.getElementById('reset-button').addEventListener('click', () => {
        if (confirm('¿Estás seguro de que quieres reiniciar todo tu progreso?')) {
            localStorage.clear();
            approvedSubjects.clear();
            updateUI();
        }
    });

    document.querySelectorAll('.subject').forEach(subjectDiv => {
        subjectDiv.addEventListener('click', () => {
            const subjectCode = subjectDiv.dataset.code;
            const subjectName = subjectDiv.dataset.name;
            
            // Verifica si está disponible o ya tiene una nota
            if (subjectDiv.classList.contains('available') || subjectDiv.classList.contains('approved') || subjectDiv.classList.contains('failed')) {
                showModal(subjectCode, subjectName);
            } else {
                alert('No puedes ingresar una nota en esta materia. Es correlativa de otra que no has aprobado.');
            }
        });
    });

    // Lógica del modal
    const modal = document.getElementById('gradeModal');
    const gradeInput = document.getElementById('modalGradeInput');
    const saveButton = document.getElementById('saveGradeButton');
    const closeButton = document.querySelector('.close-button');

    // Botón de guardar nota
    saveButton.addEventListener('click', () => {
        const grade = parseFloat(gradeInput.value);

        if (!isNaN(grade) && grade >= 1 && grade <= 10) {
            approvedSubjects.set(activeSubjectId, grade);
            localStorage.setItem('approvedSubjects', JSON.stringify(Array.from(approvedSubjects.entries())));
            hideModal();
            updateUI();
        } else {
            alert('Por favor, ingresa una nota válida entre 1 y 10.');
            gradeInput.focus();
        }
    });

    // Cerrar modal con el botón X
    closeButton.addEventListener('click', hideModal);

    // Cerrar modal al hacer clic fuera del contenido
    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            hideModal();
        }
    });

    // Cerrar modal con la tecla Esc
    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.classList.contains('show')) {
            hideModal();
        }
    });
    
    // Al cargar la página, se actualiza la interfaz
    updateUI();
});