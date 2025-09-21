package school.sptech.spring_rabbitmq.livro;

import jakarta.validation.Valid;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("api/livros")
public class LivroController {

    private final RabbitTemplate rabbitTemplate;

    public LivroController(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody LivroDto dto) {
        rabbitTemplate.convertAndSend(dto);
        return ResponseEntity.accepted().body("Livro publicado com id=" + dto.id());
    }
}
