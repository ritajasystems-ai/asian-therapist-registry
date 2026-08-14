update clinicians
set accepting_patients = false
where verification_status in ('rejected', 'paused')
  and accepting_patients = true;
