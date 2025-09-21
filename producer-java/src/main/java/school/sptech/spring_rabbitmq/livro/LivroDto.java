package school.sptech.spring_rabbitmq.livro;

import jakarta.validation.constraints.*;

public record LivroDto(
        @NotBlank Integer id,
        @NotBlank String titulo,
        @NotBlank String autor,
        @Min(0) @Max(5) Integer nota,
        @NotNull TipoLivro tipo,
        @NotNull Boolean lido
) {
}
