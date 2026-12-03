import io
import unittest
from unittest.mock import patch
from PIL import Image
from describe_item import describe_photo, validate, RateLimiter
from reference_api import create_app

GOOD = {'category': 'wig', 'colorName': 'dark red', 'hair': {'length': 'short', 'style': 'messy', 'bangs': 'yes'}, 'confidence': .8}

class DescriptionTests(unittest.TestCase):
    def test_validation(self):
        self.assertEqual(validate(GOOD), GOOD)
        self.assertIsNone(validate({**GOOD, 'colorName': '#ffffff'}))
        self.assertIsNone(validate({**GOOD, 'hair': {'length': 'short'}}))
    def test_retired_cloud_call(self):
        image = Image.new('RGB', (32, 32)); image.putpixel((0, 0), (255, 0, 0))
        self.assertIsNone(describe_photo(image))
    def test_rate_limit(self):
        limiter = RateLimiter(limit=1)
        self.assertTrue(limiter.allow('x')); self.assertFalse(limiter.allow('x'))
    def test_corrupt(self):
        app = create_app(pipeline=object())
        response = app.test_client().post('/api/describe-item', data={'image': (io.BytesIO(b'bad'), 'bad.png')})
        self.assertTrue(response.get_json()['fallback'])

if __name__ == '__main__': unittest.main()
