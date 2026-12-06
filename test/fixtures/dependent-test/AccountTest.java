import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class AccountTest {
    @Test
    public void testDeposit() {
        assertEquals(25, new Account().balanceAfterDeposit(25));
    }

    @Test
    public void testBalanceAfterDeposit() {
        testDeposit();
        assertEquals(50, new Account().balanceAfterDeposit(50));
    }

    @Test
    public void testSelfCall() {
        // Deliberate static-analysis fixture; the detector never executes it.
        testSelfCall();
    }

    @Test
    public void testCallsHelper() {
        assertEquals(25, depositAndGetBalance());
    }

    private int depositAndGetBalance() {
        return new Account().balanceAfterDeposit(25);
    }
}
