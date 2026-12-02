package v3

import (
	"sync"
	"testing"
	"time"
)

func TestConvert(t *testing.T) {
	r := New()
	r.Set("EUR", 1_100_000)
	r.Set("USD", 1_000_000)
	if got, err := r.Convert(100, "EUR", "USD"); err != nil || got != 110 {
		t.Fatalf("Convert(100, EUR, USD) = %d, %v; want 110", got, err)
	}
	if _, err := r.Convert(100, "EUR", "GBP"); err == nil {
		t.Fatal("Convert to a currency without a rate: want an error")
	}
}

// Readers convert while a writer updates the rates for 300 ms. There is no timeout inside the test
// on purpose: run it as go test -timeout 5s ./v3/ and, if it hangs, read the goroutine dump that
// the timeout prints.
func TestConvertWhileRatesChange(t *testing.T) {
	r := New()
	r.Set("EUR", 1_100_000)
	r.Set("USD", 1_000_000)
	stop := make(chan struct{})
	var wg sync.WaitGroup
	for range 4 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				select {
				case <-stop:
					return
				default:
				}
				if _, err := r.Convert(100, "EUR", "USD"); err != nil {
					t.Error(err)
					return
				}
			}
		}()
	}
	wg.Add(1)
	go func() {
		defer wg.Done()
		for i := int64(0); ; i++ {
			select {
			case <-stop:
				return
			default:
			}
			r.Set("EUR", 1_100_000+i%100)
		}
	}()
	time.Sleep(300 * time.Millisecond)
	close(stop)
	wg.Wait()
}
