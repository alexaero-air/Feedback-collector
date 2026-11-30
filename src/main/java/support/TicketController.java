package support;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketRepository tickets;

    public TicketController(TicketRepository tickets) {
        this.tickets = tickets;
    }

    @GetMapping
    public List<Ticket> list() {
        return tickets.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ticket> get(@PathVariable Long id) {
        return tickets.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Ticket> create(@Valid @RequestBody TicketRequest request) {
        Ticket ticket = new Ticket();
        ticket.setTopic(request.topic().trim());
        ticket.setMessage(request.message().trim());
        ticket.setStatus("Новое");
        ticket.setCreatedAt(Instant.now());
        return ResponseEntity.status(HttpStatus.CREATED).body(tickets.save(ticket));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> onValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .findFirst()
                .orElse("Некорректные данные");
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }

    public record TicketRequest(
            @NotBlank(message = "Выберите тему обращения")
            @Size(max = 120, message = "Тема слишком длинная")
            String topic,

            @NotBlank(message = "Введите текст обращения")
            @Size(max = 4000, message = "Текст обращения слишком длинный")
            String message
    ) {
    }
}
