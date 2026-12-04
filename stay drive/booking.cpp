extern "C" {

    double calculateTotal(double price, int nights) {
        if (price <= 0 || nights <= 0)
            return 0;

        return price * nights;
    }

    int checkAvailability(int rooms) {
        return rooms > 0 ? 1 : 0;
    }
}