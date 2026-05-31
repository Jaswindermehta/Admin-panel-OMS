class AppException(Exception):
    def __init__(self, message: str):
        self.message = message
        super().__init__(self.message)

class ResourceNotFoundException(AppException):
    pass

class ResourceAlreadyExistsException(AppException):
    pass

class BusinessRuleViolationException(AppException):
    pass
